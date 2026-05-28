import React, { useState, useEffect } from 'react'
import {
  Plus, Search, Edit2, Trash2, X, Users, Building2,
  TrendingUp, ShieldCheck, ChevronRight, MoreVertical,
  Briefcase, Mail, Calendar, DollarSign, UserCheck, Download, Filter,
  Code2, Megaphone, Landmark, Palette, Zap, Headphones, Scale, Rocket
} from 'lucide-react'
import { getAllDepartments, addDepartment, updateDepartment, deleteDepartment } from '../../supabase/departments'
import { getEmployees } from '../../supabase/employees'
import { useToast } from '../../components/Toast'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import './Departments.css'

// Department icon/color mapping — uses Lucide components for professional look
const DEPT_THEMES = {
  'Engineering':      { Icon: Code2,      color: '#2563EB', bg: '#EFF6FF', accent: '#3B82F6' },
  'Marketing':        { Icon: Megaphone,  color: '#7C3AED', bg: '#F5F3FF', accent: '#8B5CF6' },
  'Human Resources':  { Icon: Users,      color: '#0D9488', bg: '#F0FDFA', accent: '#14B8A6' },
  'Sales':            { Icon: TrendingUp, color: '#059669', bg: '#ECFDF5', accent: '#10B981' },
  'Finance':          { Icon: Landmark,   color: '#D97706', bg: '#FFFBEB', accent: '#F59E0B' },
  'Design':           { Icon: Palette,    color: '#EC4899', bg: '#FDF2F8', accent: '#F472B6' },
  'Operations':       { Icon: Zap,        color: '#0284C7', bg: '#F0F9FF', accent: '#38BDF8' },
  'Customer Support': { Icon: Headphones, color: '#DC2626', bg: '#FEF2F2', accent: '#F87171' },
  'Legal':            { Icon: Scale,      color: '#4F46E5', bg: '#EEF2FF', accent: '#6366F1' },
  'Product':          { Icon: Rocket,     color: '#1B3A6B', bg: '#D7E2FF', accent: '#4A72B8' },
}

function getDeptTheme(name) {
  if (DEPT_THEMES[name]) return DEPT_THEMES[name]
  // Generate a deterministic theme for unknown departments
  const hash = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  const hue = hash % 360
  return {
    Icon: Building2,
    color: `hsl(${hue}, 55%, 40%)`,
    bg: `hsl(${hue}, 55%, 96%)`,
    accent: `hsl(${hue}, 55%, 55%)`
  }
}

export default function Departments() {
  const { showToast } = useToast()

  // Data
  const [departments, setDepartments] = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)

  // Search
  const [searchQuery, setSearchQuery] = useState('')

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [selectedDept, setSelectedDept] = useState(null)

  // Form
  const [formData, setFormData] = useState({ dept_id: '', name: '' })
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    try {
      const [deptData, empData] = await Promise.all([
        getAllDepartments(),
        getEmployees()
      ])
      setDepartments(deptData || [])
      setEmployees(empData || [])
    } catch (err) {
      console.error('Error fetching department data:', err)
      showToast('Failed to fetch department data.', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Helper: get employees for a department
  const getEmployeesForDept = (deptId) => {
    return employees.filter(e => e.department_id === deptId)
  }

  // Helper: get department head (first employee or designation-based)
  const getDeptHead = (deptId) => {
    const deptEmployees = getEmployeesForDept(deptId)
    // Try to find manager/lead
    const head = deptEmployees.find(e =>
      e.designation && (
        e.designation.toLowerCase().includes('manager') ||
        e.designation.toLowerCase().includes('head') ||
        e.designation.toLowerCase().includes('director') ||
        e.designation.toLowerCase().includes('lead')
      )
    )
    return head || deptEmployees[0] || null
  }

  // Filter
  const filteredDepartments = departments.filter(dept => {
    const q = searchQuery.toLowerCase()
    return (
      dept.name?.toLowerCase().includes(q) ||
      dept.dept_id?.toLowerCase().includes(q)
    )
  })

  // Top KPI departments (first 4)
  const kpiDepartments = departments.slice(0, 4)

  // Compute stats
  const totalEmployees = employees.length
  const totalDepartments = departments.length
  const avgPerDept = totalDepartments > 0 ? Math.round(totalEmployees / totalDepartments) : 0

  // Form validation
  const validateForm = () => {
    const errors = {}
    if (!formData.dept_id.trim()) {
      errors.dept_id = 'Department ID is required.'
    } else if (!/^DEPT-[A-Z0-9]+$/i.test(formData.dept_id.trim())) {
      errors.dept_id = 'Must follow DEPT-XXX format (e.g. DEPT-FIN).'
    }
    if (!formData.name.trim()) {
      errors.name = 'Department name is required.'
    }
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Modal handlers
  const openAddModal = () => {
    setFormData({ dept_id: '', name: '' })
    setFormErrors({})
    setIsAddModalOpen(true)
  }

  const openEditModal = (dept, e) => {
    if (e) e.stopPropagation()
    setSelectedDept(dept)
    setFormData({ dept_id: dept.dept_id || '', name: dept.name || '' })
    setFormErrors({})
    setIsEditModalOpen(true)
  }

  const openDeleteConfirm = (dept, e) => {
    if (e) e.stopPropagation()
    setSelectedDept(dept)
    setIsDeleteConfirmOpen(true)
  }

  const openDetail = (dept) => {
    setSelectedDept(dept)
    setIsDetailOpen(true)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const handleAddSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return
    setSubmitting(true)
    try {
      await addDepartment({
        dept_id: formData.dept_id.toUpperCase().trim(),
        name: formData.name.trim()
      })
      showToast('Department created successfully.', 'success')
      setIsAddModalOpen(false)
      fetchData()
    } catch (err) {
      console.error(err)
      showToast(err.message || 'Failed to create department.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return
    setSubmitting(true)
    try {
      await updateDepartment(selectedDept.id, {
        dept_id: formData.dept_id.toUpperCase().trim(),
        name: formData.name.trim()
      })
      showToast('Department updated successfully.', 'success')
      setIsEditModalOpen(false)
      fetchData()
    } catch (err) {
      console.error(err)
      showToast(err.message || 'Failed to update department.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteConfirm = async () => {
    setSubmitting(true)
    try {
      await deleteDepartment(selectedDept.id)
      showToast('Department deleted successfully.', 'success')
      setIsDeleteConfirmOpen(false)
      if (isDetailOpen && selectedDept) setIsDetailOpen(false)
      fetchData()
    } catch (err) {
      console.error(err)
      showToast('Failed to delete department.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // Formatting utility
  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) return dateStr
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const day = String(date.getDate()).padStart(2, '0')
    const month = months[date.getMonth()]
    const year = date.getFullYear()
    return `${month} ${day}, ${year}`
  }

  // Stability badge helper
  const getStability = (count) => {
    if (count >= 5) return { label: 'HIGH', className: 'stability--high' }
    if (count >= 2) return { label: 'STABLE', className: 'stability--stable' }
    return { label: 'LOW', className: 'stability--low' }
  }

  return (
    <div className="departments-page">
      {/* Page Header */}
      <section className="dept-page-header">
        <div className="dept-page-header__text">
          <div className="dept-breadcrumb">
            <span className="text-muted">Organization</span>
            <ChevronRight size={14} className="text-muted" />
            <span className="dept-breadcrumb__active">Departments</span>
          </div>
          <h1 className="dept-page-title">Department Directory</h1>
          <p className="dept-page-subtitle">
            Manage cross-functional teams and resource allocation across the enterprise.
          </p>
        </div>
        <div className="dept-page-header__actions">
          <button className="btn btn--primary add-dept-btn" onClick={openAddModal}>
            <Plus size={18} />
            <span>Add Department</span>
          </button>
        </div>
      </section>

      {/* KPI Cards — Compact */}
      <section className="dept-kpi-grid">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="dept-kpi-card dept-kpi-card--skeleton">
              <div className="skeleton-line skeleton-line--sm" />
              <div className="skeleton-line skeleton-line--lg" />
              <div className="skeleton-line skeleton-line--md" />
            </div>
          ))
        ) : kpiDepartments.length === 0 ? (
          <div className="dept-kpi-empty">
            <Building2 size={32} className="text-muted" />
            <p>No departments created yet.</p>
          </div>
        ) : (
          kpiDepartments.map((dept) => {
            const theme = getDeptTheme(dept.name)
            const count = getEmployeesForDept(dept.id).length
            const head = getDeptHead(dept.id)
            const stability = getStability(count)

            return (
              <div
                key={dept.id}
                className="dept-kpi-card"
                onClick={() => openDetail(dept)}
                style={{ '--card-accent': theme.color, '--card-bg': theme.bg }}
              >
                <div className="dept-kpi-card__top">
                  <div className="dept-kpi-card__icon" style={{ background: theme.bg, color: theme.color }}>
                    <theme.Icon size={18} strokeWidth={2} />
                  </div>
                  <div className={`dept-kpi-card__badge ${stability.className}`}>
                    {stability.label}
                  </div>
                </div>
                <h3 className="dept-kpi-card__name">{dept.name}</h3>
                <div className="dept-kpi-card__meta">
                  <div className="dept-kpi-card__meta-item">
                    <span className="dept-kpi-card__meta-label">DEPARTMENT HEAD</span>
                    <span className="dept-kpi-card__meta-value">{head ? head.full_name : '—'}</span>
                  </div>
                  <div className="dept-kpi-card__meta-item">
                    <span className="dept-kpi-card__meta-label">TOTAL EMPLOYEES</span>
                    <span className="dept-kpi-card__meta-value dept-kpi-card__count">{count}</span>
                  </div>
                </div>
                <div className="dept-kpi-card__bar">
                  <div
                    className="dept-kpi-card__bar-fill"
                    style={{
                      width: totalEmployees > 0 ? `${(count / totalEmployees) * 100}%` : '0%',
                      background: theme.accent
                    }}
                  />
                </div>
                <div className="dept-kpi-card__footer">
                  <div className="dept-kpi-card__avatars">
                    {getEmployeesForDept(dept.id).slice(0, 3).map((emp, idx) => (
                      <div
                        key={emp.id}
                        className="dept-kpi-card__avatar"
                        style={{ zIndex: 3 - idx }}
                        title={emp.full_name}
                      >
                        {emp.full_name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                      </div>
                    ))}
                    {count > 3 && (
                      <div className="dept-kpi-card__avatar dept-kpi-card__avatar--more">
                        +{count - 3}
                      </div>
                    )}
                  </div>
                  <ChevronRight size={16} className="dept-kpi-card__chevron" />
                </div>
              </div>
            )
          })
        )}
      </section>

      {/* Operational Details Table */}
      <section className="dept-operations">
        <div className="dept-operations__header">
          <h3 className="dept-operations__title">Operational Details</h3>
          <div className="dept-operations__tools">
            <div className="dept-operations__search">
              <Search size={16} className="dept-operations__search-icon" />
              <input
                type="text"
                placeholder="Search departments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="dept-operations__search-input"
              />
            </div>
          </div>
        </div>

        <div className="dept-table-responsive">
          <table className="dept-table">
            <thead>
              <tr>
                <th>DEPARTMENT NAME</th>
                <th>LEAD</th>
                <th>EMPLOYEES</th>
                <th>STABILITY</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="dept-table__empty">
                    <div className="dept-loading-spinner" />
                    <p>Loading departments...</p>
                  </td>
                </tr>
              ) : filteredDepartments.length === 0 ? (
                <tr>
                  <td colSpan="5" className="dept-table__empty">
                    <Building2 size={28} className="text-muted" />
                    <p>{searchQuery ? 'No departments match your search.' : 'No departments found.'}</p>
                  </td>
                </tr>
              ) : (
                filteredDepartments.map((dept) => {
                  const theme = getDeptTheme(dept.name)
                  const head = getDeptHead(dept.id)
                  const count = getEmployeesForDept(dept.id).length
                  const stability = getStability(count)

                  return (
                    <tr
                      key={dept.id}
                      className="dept-table__row"
                      onClick={() => openDetail(dept)}
                    >
                      <td>
                        <div className="dept-table__name-cell">
                          <div className="dept-table__icon" style={{ background: theme.bg, color: theme.color }}>
                            <theme.Icon size={16} strokeWidth={2} />
                          </div>
                          <div>
                            <div className="dept-table__dept-name">{dept.name}</div>
                            <div className="dept-table__dept-id">{dept.dept_id || '—'}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        {head ? (
                          <div className="dept-table__lead-cell">
                            <div className="dept-table__lead-avatar" style={{ background: theme.bg, color: theme.color }}>
                              {head.full_name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                            </div>
                            <span className="dept-table__lead-name">{head.full_name}</span>
                          </div>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td>
                        <span className="dept-table__emp-count">{count}</span>
                      </td>
                      <td>
                        <span className={`dept-stability-badge ${stability.className}`}>
                          <span className="dept-stability-badge__dot" />
                          {stability.label}
                        </span>
                      </td>
                      <td>
                        <div className="dept-table__actions" onClick={(e) => e.stopPropagation()}>
                          <button
                            className="action-btn action-btn--edit"
                            onClick={(e) => openEditModal(dept, e)}
                            title="Edit department"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            className="action-btn action-btn--delete"
                            onClick={(e) => openDeleteConfirm(dept, e)}
                            title="Delete department"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {!loading && filteredDepartments.length > 0 && (
          <div className="dept-table__footer">
            <span className="dept-table__count-label">
              DISPLAYING {filteredDepartments.length} OF {departments.length} DEPARTMENTS
            </span>
          </div>
        )}
      </section>

      {/* ═══ Department Detail Popup ═══ */}
      {isDetailOpen && selectedDept && (
        <div className="dept-detail-overlay" onClick={() => setIsDetailOpen(false)}>
          <div className="dept-detail-panel" onClick={(e) => e.stopPropagation()}>
            {(() => {
              const theme = getDeptTheme(selectedDept.name)
              const deptEmployees = getEmployeesForDept(selectedDept.id)
              const head = getDeptHead(selectedDept.id)
              const count = deptEmployees.length

              return (
                <>
                  {/* Panel Header */}
                  <div className="dept-detail__header" style={{ background: `linear-gradient(135deg, ${theme.bg} 0%, ${theme.bg}88 100%)` }}>
                    <div className="dept-detail__header-top">
                      <div className="dept-detail__icon-large" style={{ background: '#fff', color: theme.color }}>
                        <theme.Icon size={24} strokeWidth={1.8} />
                      </div>
                      <button className="dept-detail__close" onClick={() => setIsDetailOpen(false)}>
                        <X size={20} />
                      </button>
                    </div>
                    <h2 className="dept-detail__title">{selectedDept.name}</h2>
                    <p className="dept-detail__id">{selectedDept.dept_id || 'N/A'}</p>
                    <div className="dept-detail__header-actions">
                      <button className="btn btn--outline btn--sm" onClick={(e) => openEditModal(selectedDept, e)}>
                        <Edit2 size={14} /> Edit
                      </button>
                      <button className="btn btn--danger-outline btn--sm" onClick={(e) => openDeleteConfirm(selectedDept, e)}>
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  </div>

                  {/* Stats Strip */}
                  <div className="dept-detail__stats">
                    <div className="dept-detail__stat">
                      <Users size={18} style={{ color: theme.color }} />
                      <div>
                        <span className="dept-detail__stat-value">{count}</span>
                        <span className="dept-detail__stat-label">Employees</span>
                      </div>
                    </div>
                    <div className="dept-detail__stat">
                      <UserCheck size={18} style={{ color: theme.color }} />
                      <div>
                        <span className="dept-detail__stat-value">{head ? head.full_name : '—'}</span>
                        <span className="dept-detail__stat-label">Department Head</span>
                      </div>
                    </div>
                    <div className="dept-detail__stat">
                      <Calendar size={18} style={{ color: theme.color }} />
                      <div>
                        <span className="dept-detail__stat-value">{formatDate(selectedDept.created_at)}</span>
                        <span className="dept-detail__stat-label">Created</span>
                      </div>
                    </div>
                  </div>

                  {/* Employees List */}
                  <div className="dept-detail__employees">
                    <div className="dept-detail__employees-header">
                      <h4>Team Members</h4>
                      <span className="dept-detail__employees-count">{count} members</span>
                    </div>

                    {deptEmployees.length === 0 ? (
                      <div className="dept-detail__no-employees">
                        <Users size={24} className="text-muted" />
                        <p>No employees assigned to this department yet.</p>
                      </div>
                    ) : (
                      <div className="dept-detail__employees-list">
                        {deptEmployees.map((emp) => (
                          <div key={emp.id} className="dept-detail__emp-card">
                            <div className="dept-detail__emp-avatar" style={{ background: theme.bg, color: theme.color }}>
                              {emp.full_name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                            </div>
                            <div className="dept-detail__emp-info">
                              <span className="dept-detail__emp-name">{emp.full_name}</span>
                              <span className="dept-detail__emp-role">{emp.designation || 'No role assigned'}</span>
                            </div>
                            <div className="dept-detail__emp-meta">
                              <span className="dept-detail__emp-id">{emp.employee_id}</span>
                              <span className="dept-detail__emp-date">Joined {formatDate(emp.date_of_joining)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )
            })()}
          </div>
        </div>
      )}

      {/* ═══ Add Department Modal ═══ */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Create New Department"
      >
        <form onSubmit={handleAddSubmit} className="dept-form">
          <div className="form-group">
            <label htmlFor="add-dept_id">Department ID*</label>
            <input
              id="add-dept_id"
              name="dept_id"
              type="text"
              placeholder="e.g. DEPT-FIN"
              value={formData.dept_id}
              onChange={handleInputChange}
              className={formErrors.dept_id ? 'input-error' : ''}
            />
            {formErrors.dept_id && <span className="error-text">{formErrors.dept_id}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="add-name">Department Name*</label>
            <input
              id="add-name"
              name="name"
              type="text"
              placeholder="e.g. Finance"
              value={formData.name}
              onChange={handleInputChange}
              className={formErrors.name ? 'input-error' : ''}
            />
            {formErrors.name && <span className="error-text">{formErrors.name}</span>}
          </div>
          <div className="form-actions">
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => setIsAddModalOpen(false)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Department'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ═══ Edit Department Modal ═══ */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Department"
      >
        <form onSubmit={handleEditSubmit} className="dept-form">
          <div className="form-group">
            <label htmlFor="edit-dept_id">Department ID*</label>
            <input
              id="edit-dept_id"
              name="dept_id"
              type="text"
              placeholder="e.g. DEPT-FIN"
              value={formData.dept_id}
              onChange={handleInputChange}
              className={formErrors.dept_id ? 'input-error' : ''}
            />
            {formErrors.dept_id && <span className="error-text">{formErrors.dept_id}</span>}
          </div>
          <div className="form-group">
            <label htmlFor="edit-name">Department Name*</label>
            <input
              id="edit-name"
              name="name"
              type="text"
              placeholder="e.g. Finance"
              value={formData.name}
              onChange={handleInputChange}
              className={formErrors.name ? 'input-error' : ''}
            />
            {formErrors.name && <span className="error-text">{formErrors.name}</span>}
          </div>
          <div className="form-actions">
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => setIsEditModalOpen(false)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ═══ Delete Confirmation ═══ */}
      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Department"
        message={`Are you sure you want to delete "${selectedDept?.name || 'this department'}"? Employees currently assigned will become unassigned.`}
        confirmText="Delete permanently"
        isLoading={submitting}
      />
    </div>
  )
}
