import React, { useState, useEffect, useMemo, useRef } from 'react'
import {
  ChevronRight, ChevronLeft, Search, FileText, Clock, CheckCircle2,
  XCircle, AlertTriangle, Filter, Building2, Info, Inbox
} from 'lucide-react'
import { getAllLeaveRequests, updateLeaveStatus } from '../../supabase/leaves'
import { getEmployees } from '../../supabase/employees'
import { getAllDepartments } from '../../supabase/departments'
import { useToast } from '../../components/Toast'
import ConfirmDialog from '../../components/ConfirmDialog'
import Modal from '../../components/Modal'
import './Leaves.css'

// Department theme colors — consistent with Attendance/Departments pages
const DEPT_THEMES = {
  'Human Resources':  { color: '#0D9488', bg: '#F0FDFA' },
  'Engineering':      { color: '#2563EB', bg: '#EFF6FF' },
  'Marketing':        { color: '#7C3AED', bg: '#F5F3FF' },
  'Sales':            { color: '#059669', bg: '#ECFDF5' },
  'Finance':          { color: '#D97706', bg: '#FFFBEB' },
  'Design':           { color: '#EC4899', bg: '#FDF2F8' },
  'Operations':       { color: '#0284C7', bg: '#F0F9FF' },
  'Customer Support': { color: '#DC2626', bg: '#FEF2F2' },
  'Legal':            { color: '#4F46E5', bg: '#EEF2FF' },
  'Product':          { color: '#1B3A6B', bg: '#D7E2FF' },
}

function getDeptTheme(name) {
  if (!name) return { color: '#64748B', bg: '#F1F5F9' }
  if (DEPT_THEMES[name]) return DEPT_THEMES[name]
  const hash = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  const hue = hash % 360
  return {
    color: `hsl(${hue}, 55%, 40%)`,
    bg: `hsl(${hue}, 55%, 96%)`
  }
}

// Date formatting: "Oct 12, 2025"
function formatDate(dateStr) {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return dateStr
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const day = String(date.getDate()).padStart(2, '0')
  const month = months[date.getMonth()]
  const year = date.getFullYear()
  return `${month} ${day}, ${year}`
}

// Calculate days between two dates (inclusive)
function calcDays(fromStr, toStr) {
  if (!fromStr || !toStr) return 0
  const from = new Date(fromStr)
  const to = new Date(toStr)
  const diff = Math.ceil((to - from) / (1000 * 60 * 60 * 24)) + 1
  return Math.max(diff, 1)
}

// Get employee initials
function getInitials(name) {
  if (!name) return 'EE'
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
}

const ITEMS_PER_PAGE = 8

export default function Leaves() {
  const { showToast } = useToast()

  // Data states
  const [leaveRequests, setLeaveRequests] = useState([])
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)

  // Filter states
  const [statusFilter, setStatusFilter] = useState('Pending')
  const [searchQuery, setSearchQuery] = useState('')
  const [deptFilter, setDeptFilter] = useState('All')
  const [showDeptDropdown, setShowDeptDropdown] = useState(false)

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)

  // Confirm dialog states
  const [confirmAction, setConfirmAction] = useState(null) // { leaveId, action: 'Approved' | 'Rejected', empName }
  const [actionLoading, setActionLoading] = useState(false)

  // Review leave modal states
  const [selectedLeaveForReview, setSelectedLeaveForReview] = useState(null)

  const deptDropdownRef = useRef(null)

  // Click outside to close dept dropdown
  useEffect(() => {
    function handleClickOutside(e) {
      if (deptDropdownRef.current && !deptDropdownRef.current.contains(e.target)) {
        setShowDeptDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Load all data on mount
  useEffect(() => {
    fetchAllData()
  }, [])

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [statusFilter, searchQuery, deptFilter])

  async function fetchAllData() {
    setLoading(true)
    try {
      const [leavesData, empData, deptData] = await Promise.all([
        getAllLeaveRequests(),
        getEmployees(),
        getAllDepartments()
      ])
      setLeaveRequests(leavesData || [])
      setEmployees(empData || [])
      setDepartments(deptData || [])
    } catch (err) {
      console.error('Error fetching leave management data:', err)
      showToast('Failed to load leave management data.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const employeeMap = useMemo(() => new Map((employees || []).map(emp => [emp.id, emp])), [employees])
  const departmentMap = useMemo(() => new Map((departments || []).map(dept => [dept.id, dept])), [departments])

  // Enrich leave requests with employee & department names
  const enrichedLeaves = useMemo(() => {
    return leaveRequests.map(leave => {
      const emp = employeeMap.get(leave.employee_id)
      const dept = emp ? departmentMap.get(emp.department_id) : null
      return {
        ...leave,
        emp_name: emp ? emp.full_name : 'Unknown Employee',
        emp_code: emp ? emp.employee_id : '—',
        dept_name: dept ? dept.name : 'Unassigned',
        dept_id: dept ? dept.id : null,
        days: calcDays(leave.from_date, leave.to_date)
      }
    })
  }, [leaveRequests, employeeMap, departmentMap])

  // KPI stats
  const stats = useMemo(() => {
    const total = enrichedLeaves.length
    const pending = enrichedLeaves.filter(l => l.status === 'Pending').length
    const approved = enrichedLeaves.filter(l => l.status === 'Approved').length
    const rejected = enrichedLeaves.filter(l => l.status === 'Rejected').length
    return { total, pending, approved, rejected }
  }, [enrichedLeaves])

  // Filtered leaves (by status, search, and department)
  const filteredLeaves = useMemo(() => {
    return enrichedLeaves.filter(leave => {
      // Status filter
      if (statusFilter !== 'All' && leave.status !== statusFilter) return false

      // Search filter (name or employee ID)
      if (searchQuery) {
        const q = searchQuery.toLowerCase()
        const matchesName = leave.emp_name.toLowerCase().includes(q)
        const matchesId = leave.emp_code.toLowerCase().includes(q)
        if (!matchesName && !matchesId) return false
      }

      // Department filter
      if (deptFilter !== 'All' && leave.dept_name !== deptFilter) return false

      return true
    })
  }, [enrichedLeaves, statusFilter, searchQuery, deptFilter])

  // Pagination calculations
  const totalPages = Math.ceil(filteredLeaves.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredLeaves.length)
  const paginatedLeaves = filteredLeaves.slice(startIndex, endIndex)

  // Pagination range
  function getPaginationRange() {
    const range = []
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) range.push(i)
      return range
    }
    const left = Math.max(currentPage - 1, 1)
    const right = Math.min(currentPage + 1, totalPages)
    const showLeftSpill = left > 2
    const showRightSpill = right < totalPages - 1

    if (!showLeftSpill && showRightSpill) {
      for (let i = 1; i <= 3; i++) range.push(i)
      range.push('...')
      range.push(totalPages)
    } else if (showLeftSpill && !showRightSpill) {
      range.push(1)
      range.push('...')
      for (let i = totalPages - 2; i <= totalPages; i++) range.push(i)
    } else if (showLeftSpill && showRightSpill) {
      range.push(1)
      range.push('...')
      for (let i = left; i <= right; i++) range.push(i)
      range.push('...')
      range.push(totalPages)
    } else {
      for (let i = 1; i <= totalPages; i++) range.push(i)
    }
    return range
  }

  // Handle approve/reject with confirmation
  function handleActionClick(leaveId, action, empName) {
    setConfirmAction({ leaveId, action, empName })
  }

  async function handleConfirmAction() {
    if (!confirmAction) return
    setActionLoading(true)
    try {
      await updateLeaveStatus(confirmAction.leaveId, confirmAction.action)

      // Update local state immediately for responsiveness
      setLeaveRequests(prev =>
        prev.map(l =>
          l.id === confirmAction.leaveId ? { ...l, status: confirmAction.action } : l
        )
      )

      const actionWord = confirmAction.action === 'Approved' ? 'approved' : 'rejected'
      showToast(`Leave request ${actionWord} for ${confirmAction.empName}.`, 'success')
      setConfirmAction(null)
    } catch (err) {
      console.error('Error updating leave status:', err)
      showToast(err.message || 'Failed to update leave status.', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  async function handleModalStatusUpdate(status) {
    if (!selectedLeaveForReview) return
    setActionLoading(true)
    try {
      await updateLeaveStatus(selectedLeaveForReview.id, status)

      // Update local state immediately for responsiveness
      setLeaveRequests(prev =>
        prev.map(l =>
          l.id === selectedLeaveForReview.id ? { ...l, status } : l
        )
      )

      const actionWord = status === 'Approved' ? 'approved' : 'rejected'
      showToast(`Leave request ${actionWord} successfully.`, 'success')
      setSelectedLeaveForReview(null)
    } catch (err) {
      console.error('Error updating leave status:', err)
      showToast(err.message || 'Failed to update leave status.', 'error')
    } finally {
      setActionLoading(false)
    }
  }

  // Unique department names for filter
  const uniqueDepts = useMemo(() => {
    const names = [...new Set(enrichedLeaves.map(l => l.dept_name).filter(Boolean))]
    return names.sort()
  }, [enrichedLeaves])

  if (loading) {
    return (
      <div className="leaves-page leaves-loading-state">
        <div className="leaves-spinner"></div>
        <span>Loading leave management panel...</span>
      </div>
    )
  }

  return (
    <div className="leaves-page">
      {/* ── Page Header ── */}
      <header className="leaves-header">
        <div className="leaves-breadcrumb">
          <span>HR</span>
          <ChevronRight size={14} />
          <span className="leaves-breadcrumb__active">Leave Management</span>
        </div>
        <h1 className="leaves-title">Leave Management</h1>
        <p className="leaves-subtitle">
          Review, approve, or reject employee leave requests. Once a decision is made, it cannot be changed.
        </p>
      </header>

      {/* ── KPI Stat Cards ── */}
      <section className="leaves-kpi-grid">
        <article className="leaves-kpi-card">
          <div className="leaves-kpi-card__top">
            <div className="leaves-kpi-card__icon" style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}>
              <FileText size={18} />
            </div>
            <span className="leaves-kpi-card__title">Total Requests</span>
          </div>
          <span className="leaves-kpi-card__value">{stats.total}</span>
        </article>

        <article className="leaves-kpi-card">
          <div className="leaves-kpi-card__top">
            <div className="leaves-kpi-card__icon" style={{ backgroundColor: '#FFFBEB', color: '#D97706' }}>
              <Clock size={18} />
            </div>
            <span className="leaves-kpi-card__title">Pending</span>
          </div>
          <span className="leaves-kpi-card__value">{stats.pending}</span>
        </article>

        <article className="leaves-kpi-card">
          <div className="leaves-kpi-card__top">
            <div className="leaves-kpi-card__icon" style={{ backgroundColor: '#F0FDF4', color: '#16A34A' }}>
              <CheckCircle2 size={18} />
            </div>
            <span className="leaves-kpi-card__title">Approved</span>
          </div>
          <span className="leaves-kpi-card__value">{stats.approved}</span>
        </article>

        <article className="leaves-kpi-card">
          <div className="leaves-kpi-card__top">
            <div className="leaves-kpi-card__icon" style={{ backgroundColor: '#FEF2F2', color: '#DC2626' }}>
              <XCircle size={18} />
            </div>
            <span className="leaves-kpi-card__title">Rejected</span>
          </div>
          <span className="leaves-kpi-card__value">{stats.rejected}</span>
        </article>
      </section>

      {/* ── Filter Controls ── */}
      <div className="leaves-controls">
        <div className="leaves-filter-pills">
          {['All', 'Pending', 'Approved', 'Rejected'].map(filter => {
            const count = filter === 'All' ? stats.total
              : filter === 'Pending' ? stats.pending
              : filter === 'Approved' ? stats.approved
              : stats.rejected

            return (
              <button
                key={filter}
                className={`leaves-pill ${statusFilter === filter ? 'leaves-pill--active' : ''}`}
                onClick={() => setStatusFilter(filter)}
              >
                {filter}
                <span className="leaves-pill__count">{count}</span>
              </button>
            )
          })}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Department filter */}
          <div className="leaves-dept-filter" ref={deptDropdownRef}>
            <button
              className={`leaves-dept-trigger ${deptFilter !== 'All' ? 'leaves-dept-trigger--active' : ''}`}
              onClick={() => setShowDeptDropdown(prev => !prev)}
            >
              <Building2 size={14} />
              <span>{deptFilter === 'All' ? 'All Depts' : deptFilter}</span>
              <ChevronRight size={12} style={{ transform: showDeptDropdown ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s' }} />
            </button>

            {showDeptDropdown && (
              <div className="leaves-dept-dropdown">
                <button
                  className={`leaves-dept-option ${deptFilter === 'All' ? 'leaves-dept-option--active' : ''}`}
                  onClick={() => { setDeptFilter('All'); setShowDeptDropdown(false) }}
                >
                  All Departments
                </button>
                {uniqueDepts.map(dept => (
                  <button
                    key={dept}
                    className={`leaves-dept-option ${deptFilter === dept ? 'leaves-dept-option--active' : ''}`}
                    onClick={() => { setDeptFilter(dept); setShowDeptDropdown(false) }}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search */}
          <div className="leaves-search-wrapper">
            <Search size={16} />
            <input
              type="text"
              className="leaves-search-input"
              placeholder="Search requests..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* ── Leave Requests Table ── */}
      <div className="leaves-table-card">
        <div className="leaves-table-header">
          <div>
            <div className="leaves-table-header__title">Leave Requests</div>
            <div className="leaves-table-header__subtitle">
              {filteredLeaves.length} {filteredLeaves.length === 1 ? 'request' : 'requests'} found
            </div>
          </div>
        </div>

        {filteredLeaves.length === 0 ? (
          <div className="leaves-empty-state">
            <div className="leaves-empty-icon">
              <Inbox size={24} />
            </div>
            <div className="leaves-empty-title">No leave requests found</div>
            <div className="leaves-empty-desc">
              {statusFilter !== 'All'
                ? `There are no ${statusFilter.toLowerCase()} leave requests matching your criteria.`
                : 'No leave requests have been submitted yet.'}
            </div>
          </div>
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table className="leaves-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Department</th>
                    <th>Leave Type</th>
                    <th>Dates</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedLeaves.map(leave => {
                    const deptTheme = getDeptTheme(leave.dept_name)
                    const isPending = leave.status === 'Pending'

                    return (
                      <tr 
                        key={leave.id} 
                        className="clickable-row" 
                        onClick={() => setSelectedLeaveForReview(leave)}
                      >
                        {/* Employee */}
                        <td>
                          <div className="leave-emp-cell">
                            <div className="leave-emp-avatar">
                              {getInitials(leave.emp_name)}
                            </div>
                            <div className="leave-emp-info">
                              <span className="leave-emp-name">{leave.emp_name}</span>
                              <span className="leave-emp-id">#{leave.emp_code}</span>
                            </div>
                          </div>
                        </td>

                        {/* Department */}
                        <td>
                          <span
                            className="leave-dept-badge"
                            style={{ backgroundColor: deptTheme.bg, color: deptTheme.color }}
                          >
                            {leave.dept_name}
                          </span>
                        </td>

                        {/* Leave Type */}
                        <td>
                          <span className={`leave-type-badge leave-type--${leave.leave_type?.toLowerCase()}`}>
                            {leave.leave_type || 'N/A'}
                          </span>
                        </td>

                        {/* Dates */}
                        <td>
                          <div className="leave-date-cell">
                            <span className="leave-date-range">
                              {formatDate(leave.from_date)} – {formatDate(leave.to_date)}
                            </span>
                            <span className="leave-date-duration">
                              {leave.days} {leave.days === 1 ? 'Day' : 'Days'}
                            </span>
                          </div>
                        </td>

                        {/* Reason */}
                        <td>
                          <div className="leave-reason-tooltip">
                            <span className="leave-reason">
                              {leave.reason
                                ? (leave.reason.length > 60 ? leave.reason.substring(0, 60) + '...' : leave.reason)
                                : '—'}
                            </span>
                            {leave.reason && leave.reason.length > 60 && (
                              <div className="leave-reason-tooltip__text">{leave.reason}</div>
                            )}
                          </div>
                        </td>

                        {/* Status */}
                        <td>
                          <span className={`leave-status-badge leave-status--${leave.status?.toLowerCase()}`}>
                            {leave.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td>
                          <div className="leave-actions-cell" style={{ justifyContent: 'center' }}>
                            {isPending ? (
                              <>
                                <button
                                  className="leave-action-btn leave-action-btn--approve"
                                  title="Approve Leave"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleActionClick(leave.id, 'Approved', leave.emp_name)
                                  }}
                                >
                                  <CheckCircle2 size={16} />
                                </button>
                                <button
                                  className="leave-action-btn leave-action-btn--reject"
                                  title="Reject Leave"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handleActionClick(leave.id, 'Rejected', leave.emp_name)
                                  }}
                                >
                                  <XCircle size={16} />
                                </button>
                              </>
                            ) : (
                              <span className="leave-processed-text">
                                Processed by<br />HR
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="leaves-pagination">
                <div className="leaves-pagination__info">
                  Showing <span>{filteredLeaves.length === 0 ? 0 : startIndex + 1}</span> to{' '}
                  <span>{endIndex}</span> of <span>{filteredLeaves.length}</span> entries
                </div>
                <div className="leaves-pagination__controls">
                  <button
                    className="leaves-page-btn"
                    onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                    disabled={currentPage === 1}
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={14} />
                  </button>

                  {getPaginationRange().map((page, idx) =>
                    page === '...' ? (
                      <span key={`ellipsis-${idx}`} className="leaves-page-ellipsis">...</span>
                    ) : (
                      <button
                        key={page}
                        className={`leaves-page-btn ${currentPage === page ? 'leaves-page-btn--active' : ''}`}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    )
                  )}

                  <button
                    className="leaves-page-btn"
                    onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    aria-label="Next page"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── Notice Footer ── */}
      <footer className="leaves-notice">
        <Info size={14} />
        <span>
          Once a leave request has been approved or rejected, the decision is final and cannot be reversed.
          Leaves are processed on a per-department basis.
        </span>
      </footer>

      {/* ── Review Leave Details Modal ── */}
      {selectedLeaveForReview && (
        <Modal
          isOpen={!!selectedLeaveForReview}
          onClose={() => setSelectedLeaveForReview(null)}
          title="Leave Request Details"
        >
          <div className="review-leave-modal-content">
            <div className="review-leave-modal-section">
              <div className="review-leave-field-group">
                <span className="review-leave-label">Employee</span>
                <span className="review-leave-value">
                  {selectedLeaveForReview.emp_name} (ID: #{selectedLeaveForReview.emp_code})
                </span>
              </div>
              <div className="review-leave-field-group">
                <span className="review-leave-label">Department</span>
                <span className="review-leave-value">{selectedLeaveForReview.dept_name}</span>
              </div>
            </div>

            <div className="review-leave-modal-section">
              <div className="review-leave-field-group">
                <span className="review-leave-label">Leave Type</span>
                <div>
                  <span className={`leave-type-badge leave-type--${selectedLeaveForReview.leave_type?.toLowerCase()}`}>
                    {selectedLeaveForReview.leave_type}
                  </span>
                </div>
              </div>
              <div className="review-leave-field-group">
                <span className="review-leave-label">Status</span>
                <div>
                  <span className={`leave-status-badge leave-status--${selectedLeaveForReview.status?.toLowerCase()}`}>
                    {selectedLeaveForReview.status}
                  </span>
                </div>
              </div>
            </div>

            <div className="review-leave-modal-section">
              <div className="review-leave-field-group">
                <span className="review-leave-label">Duration</span>
                <span className="review-leave-value">
                  {formatDate(selectedLeaveForReview.from_date)} – {formatDate(selectedLeaveForReview.to_date)}
                  <span className="review-leave-days-count">
                    ({selectedLeaveForReview.days} {selectedLeaveForReview.days === 1 ? 'Day' : 'Days'})
                  </span>
                </span>
              </div>
              <div className="review-leave-field-group">
                <span className="review-leave-label">Date Applied</span>
                <span className="review-leave-value">{formatDate(selectedLeaveForReview.applied_at)}</span>
              </div>
            </div>

            <div className="review-leave-modal-section reason-section">
              <div className="review-leave-field-group full-width">
                <span className="review-leave-label">Reason for Leave</span>
                <div className="review-leave-reason-text">
                  {selectedLeaveForReview.reason || 'No reason provided.'}
                </div>
              </div>
            </div>

            {selectedLeaveForReview.status === 'Pending' ? (
              <div className="review-leave-actions">
                <button
                  className="review-btn btn-approve"
                  onClick={() => handleModalStatusUpdate('Approved')}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Processing...' : 'Approve Request'}
                </button>
                <button
                  className="review-btn btn-reject"
                  onClick={() => handleModalStatusUpdate('Rejected')}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Processing...' : 'Reject Request'}
                </button>
                <button
                  className="review-btn btn-close"
                  onClick={() => setSelectedLeaveForReview(null)}
                  disabled={actionLoading}
                >
                  Close
                </button>
              </div>
            ) : (
              <div className="review-leave-actions processed-actions">
                <p className="processed-message">
                  This request was already <strong>{selectedLeaveForReview.status.toLowerCase()}</strong> and cannot be modified.
                </p>
                <button
                  className="review-btn btn-close full-width"
                  onClick={() => setSelectedLeaveForReview(null)}
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* ── Confirm Dialog ── */}
      <ConfirmDialog
        isOpen={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmAction}
        title={confirmAction?.action === 'Approved' ? 'Approve Leave Request' : 'Reject Leave Request'}
        message={
          confirmAction?.action === 'Approved'
            ? `Are you sure you want to approve the leave request for ${confirmAction?.empName}? This action cannot be undone.`
            : `Are you sure you want to reject the leave request for ${confirmAction?.empName}? This action cannot be undone.`
        }
        confirmText={confirmAction?.action === 'Approved' ? 'Approve' : 'Reject'}
        cancelText="Cancel"
        isLoading={actionLoading}
      />
    </div>
  )
}
