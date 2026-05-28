import React, { useState, useEffect, useMemo, useRef } from 'react'
import {
  ChevronRight, ChevronLeft, Search, Building2, Landmark, Users,
  Scissors, Download, CircleDollarSign, Inbox, Info, AlertTriangle, Coins
} from 'lucide-react'
import { getPayrollByMonth, generatePayroll, checkPayrollExists } from '../../supabase/payroll'
import { getEmployees } from '../../supabase/employees'
import { getAllDepartments } from '../../supabase/departments'
import { getAllAttendance } from '../../supabase/attendance'
import { useToast } from '../../components/Toast'
import './Payroll.css'

// Department theme colors — consistent with Leaves/Attendance pages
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

// Month names for display
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
]

// Short month names
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Format currency
function formatCurrency(value) {
  if (value == null || isNaN(value)) return '₹0.00'
  const num = parseFloat(value)
  return '₹' + num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// Get employee initials
function getInitials(name) {
  if (!name) return 'EE'
  return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
}

const ITEMS_PER_PAGE = 10

export default function Payroll() {
  const { showToast } = useToast()

  // Data states
  const [payrollRecords, setPayrollRecords] = useState([])
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [allAttendance, setAllAttendance] = useState([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  // Month/Year selector
  const now = new Date()
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1) // 1-indexed
  const [selectedYear, setSelectedYear] = useState(now.getFullYear())

  // Filter states
  const [searchQuery, setSearchQuery] = useState('')
  const [deptFilter, setDeptFilter] = useState('All')
  const [showDeptDropdown, setShowDeptDropdown] = useState(false)

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)

  // Confirm modal for generate
  const [showConfirm, setShowConfirm] = useState(false)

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

  // Load all base data on mount
  useEffect(() => {
    fetchBaseData()
  }, [])

  // Load payroll data when month/year changes
  useEffect(() => {
    fetchPayrollData()
  }, [selectedMonth, selectedYear])

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, deptFilter])

  async function fetchBaseData() {
    setLoading(true)
    try {
      const [empData, deptData, attData] = await Promise.all([
        getEmployees(),
        getAllDepartments(),
        getAllAttendance()
      ])
      setEmployees(empData || [])
      setDepartments(deptData || [])
      setAllAttendance(attData || [])

      // Also fetch payroll for current month/year
      const payrollData = await getPayrollByMonth(selectedMonth, selectedYear)
      setPayrollRecords(payrollData || [])
    } catch (err) {
      console.error('Error fetching payroll data:', err)
      showToast('Failed to load payroll data.', 'error')
    } finally {
      setLoading(false)
    }
  }

  async function fetchPayrollData() {
    try {
      const payrollData = await getPayrollByMonth(selectedMonth, selectedYear)
      setPayrollRecords(payrollData || [])
    } catch (err) {
      console.error('Error fetching payroll records:', err)
    }
  }

  // Navigate months
  function goToPreviousMonth() {
    if (selectedMonth === 1) {
      setSelectedMonth(12)
      setSelectedYear(prev => prev - 1)
    } else {
      setSelectedMonth(prev => prev - 1)
    }
  }

  function goToNextMonth() {
    if (selectedMonth === 12) {
      setSelectedMonth(1)
      setSelectedYear(prev => prev + 1)
    } else {
      setSelectedMonth(prev => prev + 1)
    }
  }

  const employeeMap = useMemo(() => new Map((employees || []).map(emp => [emp.id, emp])), [employees])
  const departmentMap = useMemo(() => new Map((departments || []).map(dept => [dept.id, dept])), [departments])

  // Enrich payroll records with employee & department info
  const enrichedPayroll = useMemo(() => {
    return payrollRecords.map(record => {
      const emp = employeeMap.get(record.employee_id)
      const dept = emp ? departmentMap.get(emp.department_id) : null

      // Calculate working days for the month
      const daysInMonth = new Date(record.year, record.month, 0).getDate()
      let workingDays = 0
      for (let d = 1; d <= daysInMonth; d++) {
        const date = new Date(record.year, record.month - 1, d)
        if (date.getDay() !== 0) workingDays++
      }

      return {
        ...record,
        emp_name: emp ? emp.full_name : 'Unknown Employee',
        emp_code: emp ? emp.employee_id : '—',
        dept_name: dept ? dept.name : 'Unassigned',
        dept_id: dept ? dept.id : null,
        designation: emp ? emp.designation : '—',
        working_days: workingDays,
        low_attendance: record.days_present < workingDays * 0.75
      }
    })
  }, [payrollRecords, employeeMap, departmentMap])

  // KPI stats
  const stats = useMemo(() => {
    const totalPayroll = enrichedPayroll.reduce((sum, r) => sum + (parseFloat(r.net_salary) || 0), 0)
    const totalDeductions = enrichedPayroll.reduce((sum, r) => sum + (parseFloat(r.deductions) || 0), 0)
    const processedCount = enrichedPayroll.length
    const totalEmployees = employees.filter(e => e.role !== 'hr').length
    const pendingCount = Math.max(totalEmployees - processedCount, 0)
    const averageSalary = processedCount > 0 ? (totalPayroll / processedCount) : 0

    return { totalPayroll, totalDeductions, processedCount, totalEmployees, pendingCount, averageSalary }
  }, [enrichedPayroll, employees])

  // Filtered payroll (search + department)
  const filteredPayroll = useMemo(() => {
    return enrichedPayroll.filter(record => {
      // Search filter
      if (searchQuery) {
        const q = searchQuery.toLowerCase()
        const matchesName = record.emp_name.toLowerCase().includes(q)
        const matchesId = record.emp_code.toLowerCase().includes(q)
        if (!matchesName && !matchesId) return false
      }

      // Department filter
      if (deptFilter !== 'All' && record.dept_name !== deptFilter) return false

      return true
    })
  }, [enrichedPayroll, searchQuery, deptFilter])

  // Pagination
  const totalPages = Math.ceil(filteredPayroll.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const endIndex = Math.min(startIndex + ITEMS_PER_PAGE, filteredPayroll.length)
  const paginatedPayroll = filteredPayroll.slice(startIndex, endIndex)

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

  // Generate payroll handler
  async function handleGeneratePayroll() {
    setShowConfirm(false)
    setGenerating(true)

    try {
      // Check if payroll already exists
      const exists = await checkPayrollExists(selectedMonth, selectedYear)
      if (exists) {
        showToast(`Payroll for ${MONTH_NAMES[selectedMonth - 1]} ${selectedYear} already exists.`, 'error')
        setGenerating(false)
        return
      }

      // Filter attendance records for the selected month
      const monthAttendance = allAttendance.filter(a => {
        const date = new Date(a.date)
        return date.getMonth() + 1 === selectedMonth && date.getFullYear() === selectedYear
      })

      // Only generate for non-HR employees
      const nonHREmployees = employees.filter(e => e.role !== 'hr')

      if (nonHREmployees.length === 0) {
        showToast('No employees found to generate payroll for.', 'error')
        setGenerating(false)
        return
      }

      await generatePayroll(selectedMonth, selectedYear, nonHREmployees, monthAttendance)

      // Refresh payroll data
      const payrollData = await getPayrollByMonth(selectedMonth, selectedYear)
      setPayrollRecords(payrollData || [])

      showToast(`Payroll generated successfully for ${MONTH_NAMES[selectedMonth - 1]} ${selectedYear}.`, 'success')
    } catch (err) {
      console.error('Error generating payroll:', err)
      showToast(err.message || 'Failed to generate payroll.', 'error')
    } finally {
      setGenerating(false)
    }
  }

  // Export CSV handler (placeholder)
  function handleExportCSV() {
    showToast('Export feature coming soon.', 'info')
  }

  // Unique department names for filter
  const uniqueDepts = useMemo(() => {
    const names = [...new Set(enrichedPayroll.map(r => r.dept_name).filter(Boolean))]
    return names.sort()
  }, [enrichedPayroll])

  const payrollExists = payrollRecords.length > 0

  if (loading) {
    return (
      <div className="payroll-page payroll-loading-state">
        <div className="payroll-spinner"></div>
        <span>Loading payroll management panel...</span>
      </div>
    )
  }

  return (
    <div className="payroll-page">
      {/* ── Page Header ── */}
      <header className="payroll-header">
        <div className="payroll-header__left">
          <div className="payroll-breadcrumb">
            <span>HR</span>
            <ChevronRight size={14} />
            <span className="payroll-breadcrumb__active">Payroll Management</span>
          </div>
          <h1 className="payroll-title">Payroll Management</h1>
          <p className="payroll-subtitle">
            Review, calculate, and disburse employee salaries.
          </p>
        </div>

        <div className="payroll-header__actions">
          {/* Month Navigator */}
          <div className="payroll-month-selector">
            <button
              className="payroll-month-selector__btn"
              onClick={goToPreviousMonth}
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="payroll-month-selector__label">
              {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
            </span>
            <button
              className="payroll-month-selector__btn"
              onClick={goToNextMonth}
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Export CSV */}
          <button className="payroll-btn payroll-btn--outline" onClick={handleExportCSV}>
            <Download size={16} />
            <span>Export CSV</span>
          </button>

          {/* Generate Payroll */}
          <button
            className="payroll-btn payroll-btn--primary"
            onClick={() => setShowConfirm(true)}
            disabled={generating || payrollExists}
          >
            <CircleDollarSign size={16} />
            <span>{generating ? 'Generating...' : 'Generate Payroll'}</span>
          </button>
        </div>
      </header>

      {/* ── KPI Stat Cards ── */}
      <section className="payroll-kpi-grid">
        <article className="payroll-kpi-card">
          <div className="payroll-kpi-card__top">
            <span className="payroll-kpi-card__title">Total Payroll</span>
            <div className="payroll-kpi-card__icon" style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}>
              <Landmark size={18} />
            </div>
          </div>
          <span className="payroll-kpi-card__value">{formatCurrency(stats.totalPayroll)}</span>
          <span className="payroll-kpi-card__meta">
            {payrollExists && (
              <span className="payroll-kpi-card__trend payroll-kpi-card__trend--up">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
                  <polyline points="17 6 23 6 23 12"></polyline>
                </svg>
                For {SHORT_MONTHS[selectedMonth - 1]} {selectedYear}
              </span>
            )}
          </span>
        </article>

        <article className="payroll-kpi-card">
          <div className="payroll-kpi-card__top">
            <span className="payroll-kpi-card__title">Employees Processed</span>
            <div className="payroll-kpi-card__icon" style={{ backgroundColor: '#F0FDF4', color: '#16A34A' }}>
              <Users size={18} />
            </div>
          </div>
          <span className="payroll-kpi-card__value">
            {Math.min(stats.processedCount, stats.totalEmployees)} / {stats.totalEmployees}
          </span>
          <span className="payroll-kpi-card__meta">
            {stats.pendingCount > 0
              ? `${stats.pendingCount} pending review`
              : 'All employees processed'
            }
          </span>
        </article>

        <article className="payroll-kpi-card">
          <div className="payroll-kpi-card__top">
            <span className="payroll-kpi-card__title">Total Deductions</span>
            <div className="payroll-kpi-card__icon" style={{ backgroundColor: '#FEF2F2', color: '#DC2626' }}>
              <Scissors size={18} />
            </div>
          </div>
          <span className="payroll-kpi-card__value">
            {stats.totalDeductions > 0 ? `-${formatCurrency(stats.totalDeductions)}` : formatCurrency(0)}
          </span>
          <span className="payroll-kpi-card__meta">Tax, benefits, and absence</span>
        </article>

        <article className="payroll-kpi-card">
          <div className="payroll-kpi-card__top">
            <span className="payroll-kpi-card__title">Average Net Pay</span>
            <div className="payroll-kpi-card__icon" style={{ backgroundColor: '#F5F3FF', color: '#7C3AED' }}>
              <Coins size={18} />
            </div>
          </div>
          <span className="payroll-kpi-card__value">{formatCurrency(stats.averageSalary)}</span>
          <span className="payroll-kpi-card__meta">Per processed employee</span>
        </article>
      </section>

      {/* ── Filter Controls ── */}
      <div className="payroll-controls">
        <div className="payroll-controls__left">
          {/* Department filter */}
          <div className="payroll-dept-filter" ref={deptDropdownRef}>
            <button
              className={`payroll-dept-trigger ${deptFilter !== 'All' ? 'payroll-dept-trigger--active' : ''}`}
              onClick={() => setShowDeptDropdown(prev => !prev)}
            >
              <Building2 size={14} />
              <span>{deptFilter === 'All' ? 'All Departments' : deptFilter}</span>
              <ChevronRight size={12} style={{ transform: showDeptDropdown ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s' }} />
            </button>

            {showDeptDropdown && (
              <div className="payroll-dept-dropdown">
                <button
                  className={`payroll-dept-option ${deptFilter === 'All' ? 'payroll-dept-option--active' : ''}`}
                  onClick={() => { setDeptFilter('All'); setShowDeptDropdown(false) }}
                >
                  All Departments
                </button>
                {uniqueDepts.map(dept => (
                  <button
                    key={dept}
                    className={`payroll-dept-option ${deptFilter === dept ? 'payroll-dept-option--active' : ''}`}
                    onClick={() => { setDeptFilter(dept); setShowDeptDropdown(false) }}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="payroll-controls__right">
          {/* Search */}
          <div className="payroll-search-wrapper">
            <Search size={16} />
            <input
              type="text"
              className="payroll-search-input"
              placeholder="Search employees..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* ── Payroll Data Table ── */}
      <div className="payroll-table-card">
        <div className="payroll-table-header">
          <div>
            <div className="payroll-table-header__title">
              Payroll — {MONTH_NAMES[selectedMonth - 1]} {selectedYear}
            </div>
            <div className="payroll-table-header__subtitle">
              {filteredPayroll.length} {filteredPayroll.length === 1 ? 'record' : 'records'} found
            </div>
          </div>
        </div>

        {filteredPayroll.length === 0 ? (
          <div className="payroll-empty-state">
            <div className="payroll-empty-icon">
              <Inbox size={24} />
            </div>
            <div className="payroll-empty-title">
              {payrollExists
                ? 'No matching records'
                : `No payroll generated for ${MONTH_NAMES[selectedMonth - 1]} ${selectedYear}`
              }
            </div>
            <div className="payroll-empty-desc">
              {payrollExists
                ? 'No payroll records match your current search or department filter.'
                : 'Click "Generate Payroll" to create salary records for all employees based on their attendance data for this month.'
              }
            </div>
            {!payrollExists && (
              <div className="payroll-empty-action">
                <button
                  className="payroll-btn payroll-btn--primary"
                  onClick={() => setShowConfirm(true)}
                  disabled={generating}
                >
                  <CircleDollarSign size={16} />
                  <span>Generate Payroll</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <div style={{ overflowX: 'auto' }}>
              <table className="payroll-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Employee Name</th>
                    <th>Department</th>
                    <th className="text-right">Base Salary</th>
                    <th className="text-center">Days Present</th>
                    <th className="text-right">Deductions</th>
                    <th className="text-right">Net Salary</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedPayroll.map(record => {
                    const deptTheme = getDeptTheme(record.dept_name)

                    return (
                      <tr
                        key={record.id}
                        className={record.low_attendance ? 'payroll-row--alert' : ''}
                      >
                        {/* ID */}
                        <td>
                          <span style={{ fontWeight: 500, color: 'var(--color-outline)' }}>
                            {record.emp_code}
                          </span>
                        </td>

                        {/* Employee Name */}
                        <td>
                          <div className="payroll-emp-cell">
                            <div className="payroll-emp-avatar">
                              {getInitials(record.emp_name)}
                            </div>
                            <div className="payroll-emp-info">
                              <span className="payroll-emp-name">
                                {record.emp_name}
                                {record.low_attendance && (
                                  <AlertTriangle size={13} className="payroll-alert-icon" />
                                )}
                              </span>
                              <span className="payroll-emp-id">
                                {record.designation || '—'}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Department */}
                        <td>
                          <span
                            className="payroll-dept-badge"
                            style={{ backgroundColor: deptTheme.bg, color: deptTheme.color }}
                          >
                            {record.dept_name}
                          </span>
                        </td>

                        {/* Base Salary */}
                        <td className="text-right">
                          <span className="payroll-salary-value payroll-salary-value--base">
                            {formatCurrency(record.base_salary)}
                          </span>
                        </td>

                        {/* Days Present */}
                        <td className="text-center">
                          <div className="payroll-days-cell">
                            <span className={`payroll-days-value ${record.low_attendance ? 'payroll-days-value--warning' : ''}`}>
                              {record.days_present}/{record.working_days}
                            </span>
                          </div>
                        </td>

                        {/* Deductions */}
                        <td className="text-right">
                          <span className="payroll-salary-value payroll-salary-value--deduction">
                            -{formatCurrency(record.deductions)}
                          </span>
                        </td>

                        {/* Net Salary */}
                        <td className="text-right">
                          <span className="payroll-salary-value payroll-salary-value--net">
                            {formatCurrency(record.net_salary)}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="payroll-pagination">
                <div className="payroll-pagination__info">
                  Showing <span>{filteredPayroll.length === 0 ? 0 : startIndex + 1}</span> to{' '}
                  <span>{endIndex}</span> of <span>{filteredPayroll.length}</span> entries
                </div>
                <div className="payroll-pagination__controls">
                  <button
                    className="payroll-page-btn"
                    onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                    disabled={currentPage === 1}
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={14} />
                  </button>

                  {getPaginationRange().map((page, idx) =>
                    page === '...' ? (
                      <span key={`ellipsis-${idx}`} className="payroll-page-ellipsis">...</span>
                    ) : (
                      <button
                        key={page}
                        className={`payroll-page-btn ${currentPage === page ? 'payroll-page-btn--active' : ''}`}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    )
                  )}

                  <button
                    className="payroll-page-btn"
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
      <footer className="payroll-notice">
        <Info size={14} />
        <span>
          Payroll for a month can only be generated once. Deductions are calculated as (Base Salary ÷ 26) × Days Absent.
          Working days exclude Sundays.
        </span>
      </footer>

      {/* ── Generate Payroll Confirm Modal ── */}
      {showConfirm && (
        <div className="payroll-confirm-overlay" onClick={() => setShowConfirm(false)}>
          <div className="payroll-confirm-modal" onClick={e => e.stopPropagation()}>
            <div
              className="payroll-confirm-modal__icon"
              style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}
            >
              <CircleDollarSign size={24} />
            </div>
            <h3 className="payroll-confirm-modal__title">Generate Payroll</h3>
            <p className="payroll-confirm-modal__desc">
              Are you sure you want to generate payroll for <strong>{MONTH_NAMES[selectedMonth - 1]} {selectedYear}</strong>?
              This will calculate salaries for all employees based on their attendance data. This action cannot be undone.
            </p>
            <div className="payroll-confirm-modal__actions">
              <button
                className="payroll-btn payroll-btn--outline"
                onClick={() => setShowConfirm(false)}
              >
                Cancel
              </button>
              <button
                className="payroll-btn payroll-btn--primary"
                onClick={handleGeneratePayroll}
                disabled={generating}
              >
                <CircleDollarSign size={16} />
                <span>{generating ? 'Generating...' : 'Generate Payroll'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
