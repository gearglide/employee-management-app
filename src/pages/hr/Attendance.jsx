import React, { useState, useEffect, useMemo } from 'react'
import {
  Users, UserCheck, AlertTriangle, Calendar, Search, Filter,
  ChevronDown, ChevronLeft, ChevronRight, Lock, CalendarDays,
  List, ShieldAlert, CheckCircle2, XCircle, Clock, Plane, RotateCcw,
  Info, Grid
} from 'lucide-react'
import { getAttendanceByDate, getAllAttendance, saveAttendance } from '../../supabase/attendance'
import { getEmployees } from '../../supabase/employees'
import { getAllDepartments } from '../../supabase/departments'
import { useToast } from '../../components/Toast'
import DataTable from '../../components/DataTable'
import ConfirmDialog from '../../components/ConfirmDialog'
import './Attendance.css'

// Department icon/theme mapping — aligns with Departments page for consistency
const DEPT_THEMES = {
  'Human Resources':  { color: '#0D9488', bg: '#F0FDFA', accent: '#14B8A6' },
  'Engineering':      { color: '#2563EB', bg: '#EFF6FF', accent: '#3B82F6' },
  'Marketing':        { color: '#7C3AED', bg: '#F5F3FF', accent: '#8B5CF6' },
  'Sales':            { color: '#059669', bg: '#ECFDF5', accent: '#10B981' },
  'Finance':          { color: '#D97706', bg: '#FFFBEB', accent: '#F59E0B' },
  'Design':           { color: '#EC4899', bg: '#FDF2F8', accent: '#F472B6' },
  'Operations':       { color: '#0284C7', bg: '#F0F9FF', accent: '#38BDF8' },
  'Customer Support': { color: '#DC2626', bg: '#FEF2F2', accent: '#F87171' },
  'Legal':            { color: '#4F46E5', bg: '#EEF2FF', accent: '#6366F1' },
  'Product':          { color: '#1B3A6B', bg: '#D7E2FF', accent: '#4A72B8' },
}

function getDeptTheme(name) {
  if (DEPT_THEMES[name]) return DEPT_THEMES[name]
  const hash = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  const hue = hash % 360
  return {
    color: `hsl(${hue}, 55%, 40%)`,
    bg: `hsl(${hue}, 55%, 96%)`,
    accent: `hsl(${hue}, 55%, 55%)`
  }
}

// Bulletproof utility to get current local date string (YYYY-MM-DD) avoiding UTC shifts
const getLocalTodayString = () => {
  const d = new Date()
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function Attendance() {
  const { showToast } = useToast()

  // Base Data States
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [allAttendance, setAllAttendance] = useState([])
  const [loading, setLoading] = useState(true)

  // Interactive UI States
  const [activeTab, setActiveTab] = useState('mark') // 'mark' | 'history'
  const [historyViewMode, setHistoryViewMode] = useState('calendar') // 'calendar' | 'list'
  const [selectedDate, setSelectedDate] = useState(getLocalTodayString())
  const [isSavedDate, setIsSavedDate] = useState(false)
  const [tempAttendance, setTempAttendance] = useState({}) // { [empId]: 'Present' | 'Absent' | ... }
  const [collapsedDepts, setCollapsedDepts] = useState({})

  // Modals & Confirm Dialogs
  const [isConfirmSaveOpen, setIsConfirmSaveOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Calendar Navigator States
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear())
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth()) // 0-indexed

  // History Filter States
  const [historySearch, setHistorySearch] = useState('')
  const [historyStartDate, setHistoryStartDate] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() - 30)
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  })
  const [historyEndDate, setHistoryEndDate] = useState(getLocalTodayString())

  // Load initial global details
  useEffect(() => {
    fetchGlobalData()
  }, [])

  // Load attendance data whenever selectedDate changes
  useEffect(() => {
    if (employees.length > 0) {
      loadAttendanceForDate(selectedDate)
    }
  }, [selectedDate, employees])

  async function fetchGlobalData() {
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
    } catch (err) {
      console.error('Error fetching global attendance page details:', err)
      showToast('Failed to load employee configuration data.', 'error')
    } finally {
      setLoading(false)
    }
  }

  async function loadAttendanceForDate(dateStr) {
    try {
      const dateRecords = await getAttendanceByDate(dateStr)
      
      if (dateRecords && dateRecords.length > 0) {
        // Records exist -> LOCK and pre-fill
        setIsSavedDate(true)
        const initialStatus = {}
        employees.forEach(emp => {
          const rec = dateRecords.find(r => r.employee_id === emp.id)
          initialStatus[emp.id] = rec ? rec.status : 'Present' // fallback to Present if record missed somehow
        })
        setTempAttendance(initialStatus)
      } else {
        // No records -> UNLOCK and default to Present
        setIsSavedDate(false)
        const initialStatus = {}
        employees.forEach(emp => {
          initialStatus[emp.id] = 'Present'
        })
        setTempAttendance(initialStatus)
      }
    } catch (err) {
      console.error(`Error loading attendance for date ${dateStr}:`, err)
      showToast('Failed to load attendance records for selected date.', 'error')
    }
  }

  // Grouping logic: group employees by department
  const groupedEmployees = useMemo(() => {
    const groups = {}
    
    // Seed departments
    departments.forEach(dept => {
      groups[dept.id] = {
        name: dept.name,
        code: dept.dept_id,
        employees: []
      }
    })
    
    // Fallback unassigned group
    const UNASSIGNED_KEY = 'unassigned'
    groups[UNASSIGNED_KEY] = {
      name: 'Unassigned Departments',
      code: 'NONE',
      employees: []
    }

    employees.forEach(emp => {
      const key = emp.department_id && groups[emp.department_id] ? emp.department_id : UNASSIGNED_KEY
      groups[key].employees.push(emp)
    })

    // Filter empty groups except we want to keep structured departments if possible
    return Object.keys(groups).reduce((acc, key) => {
      if (groups[key].employees.length > 0) {
        acc[key] = groups[key]
      }
      return acc
    }, {})
  }, [employees, departments])

  // Stat Calculations based on active selections (tempAttendance) or database logs
  const stats = useMemo(() => {
    const total = employees.length
    let present = 0
    let absent = 0
    let halfDay = 0
    let leave = 0

    Object.values(tempAttendance).forEach(status => {
      if (status === 'Present') present++
      else if (status === 'Absent') absent++
      else if (status === 'Half Day') halfDay++
      else if (status === 'On Leave') leave++
    })

    return { total, present, absent, halfDay, leave }
  }, [employees, tempAttendance])

  // Collapsible toggle helper
  const toggleDept = (deptId) => {
    setCollapsedDepts(prev => ({
      ...prev,
      [deptId]: !prev[deptId]
    }))
  }

  // Change individual employee attendance status
  const handleStatusChange = (empId, newStatus) => {
    if (isSavedDate) return // locked, no changes allowed
    setTempAttendance(prev => ({
      ...prev,
      [empId]: newStatus
    }))
  }

  // Handle Save Submission
  const handleSaveAttendance = async () => {
    if (isSavedDate) return
    setSubmitting(true)
    try {
      const recordsToSave = employees.map(emp => ({
        employee_id: emp.id,
        date: selectedDate,
        status: tempAttendance[emp.id] || 'Present'
      }))

      await saveAttendance(recordsToSave)
      showToast(`Attendance saved successfully for ${formatDate(selectedDate)}.`, 'success')
      setIsConfirmSaveOpen(false)
      
      // Refresh global statistics map
      const freshAllAttendance = await getAllAttendance()
      setAllAttendance(freshAllAttendance || [])
      setIsSavedDate(true)
    } catch (err) {
      console.error('Error saving attendance records:', err)
      showToast(err.message || 'Failed to submit daily attendance.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // Date String Formatting: "May 26, 2026"
  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) return dateStr
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const day = String(date.getDate()).padStart(2, '0')
    const month = months[date.getMonth()]
    const year = date.getFullYear()
    return `${month} ${day}, ${year}`
  }

  // ── Calendar View Calculations ──
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const monthsList = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  // Map dates in YYYY-MM-DD to status metrics counts
  const attendanceSummaryMap = useMemo(() => {
    const summary = {}
    allAttendance.forEach(record => {
      const d = record.date
      if (!summary[d]) {
        summary[d] = { Present: 0, Absent: 0, HalfDay: 0, OnLeave: 0 }
      }
      const statusKey = record.status === 'Half Day' ? 'HalfDay' : record.status === 'On Leave' ? 'OnLeave' : record.status
      summary[d][statusKey] = (summary[d][statusKey] || 0) + 1
    })
    return summary
  }, [allAttendance])

  const calendarCells = useMemo(() => {
    const firstDayIndex = new Date(calendarYear, calendarMonth, 1).getDay()
    const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate()
    const cells = []

    // Padding cells at the beginning
    for (let i = 0; i < firstDayIndex; i++) {
      cells.push({ isPadding: true, key: `pad-start-${i}` })
    }

    // Days of the active month
    for (let day = 1; day <= daysInMonth; day++) {
      const monthStr = String(calendarMonth + 1).padStart(2, '0')
      const dayStr = String(day).padStart(2, '0')
      const dateKey = `${calendarYear}-${monthStr}-${dayStr}`
      cells.push({
        isPadding: false,
        day,
        dateKey,
        key: `day-${day}`
      })
    }

    // Padding cells at the end to make it complete week grids (multiples of 7)
    const remainder = cells.length % 7
    if (remainder !== 0) {
      const padEnd = 7 - remainder
      for (let i = 0; i < padEnd; i++) {
        cells.push({ isPadding: true, key: `pad-end-${i}` })
      }
    }

    return cells
  }, [calendarYear, calendarMonth])

  const handlePrevMonth = () => {
    if (calendarMonth === 0) {
      setCalendarMonth(11)
      setCalendarYear(prev => prev - 1)
    } else {
      setCalendarMonth(prev => prev - 1)
    }
  }

  const handleNextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarMonth(0)
      setCalendarYear(prev => prev + 1)
    } else {
      setCalendarMonth(prev => prev + 1)
    }
  }

  const yearsList = useMemo(() => {
    const currentYear = new Date().getFullYear()
    const years = []
    for (let y = currentYear - 5; y <= currentYear + 1; y++) {
      years.push(y)
    }
    return years
  }, [])

  // Handle cell click on calendar to jump back to mark daily attendance
  const handleCalendarDayClick = (dateStr) => {
    setSelectedDate(dateStr)
    setActiveTab('mark')
    showToast(`Viewing attendance for ${formatDate(dateStr)}.`, 'info')
  }

  const employeeMap = useMemo(() => new Map((employees || []).map(emp => [emp.id, emp])), [employees])
  const departmentMap = useMemo(() => new Map((departments || []).map(dept => [dept.id, dept])), [departments])

  // ── List View Calculations ──
  const listTableData = useMemo(() => {
    return allAttendance
      .map(rec => {
        const emp = employeeMap.get(rec.employee_id)
        const dept = emp ? departmentMap.get(emp.department_id) : null
        return {
          id: rec.id,
          date: rec.date,
          employee_id: emp ? emp.employee_id : '—',
          full_name: emp ? emp.full_name : 'Unknown Employee',
          department_name: dept ? dept.name : 'Unassigned',
          designation: emp ? emp.designation : '—',
          status: rec.status
        }
      })
      .filter(item => {
        // Name / ID Search Filter
        const matchesSearch = historySearch
          ? item.full_name.toLowerCase().includes(historySearch.toLowerCase()) ||
            item.employee_id.toLowerCase().includes(historySearch.toLowerCase())
          : true

        // Date Range filters
        const itemDateVal = new Date(item.date).getTime()
        const startVal = historyStartDate ? new Date(historyStartDate).getTime() : null
        const endVal = historyEndDate ? new Date(historyEndDate).getTime() : null

        let matchesDate = true
        if (startVal) {
          matchesDate = matchesDate && itemDateVal >= startVal
        }
        if (endVal) {
          matchesDate = matchesDate && itemDateVal <= endVal
        }

        return matchesSearch && matchesDate
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date)) // newest records first
  }, [allAttendance, employeeMap, departmentMap, historySearch, historyStartDate, historyEndDate])

  const listColumns = [
    {
      header: 'Date',
      accessor: 'date',
      width: '15%',
      render: (row) => formatDate(row.date)
    },
    {
      header: 'Employee ID',
      accessor: 'employee_id',
      width: '15%'
    },
    {
      header: 'Full Name',
      accessor: 'full_name',
      width: '25%'
    },
    {
      header: 'Department',
      accessor: 'department_name',
      width: '20%'
    },
    {
      header: 'Status',
      accessor: 'status',
      width: '25%',
      render: (row) => {
        let badgeClass = ''
        if (row.status === 'Present') badgeClass = 'status-badge-present'
        else if (row.status === 'Absent') badgeClass = 'status-badge-absent'
        else if (row.status === 'Half Day') badgeClass = 'status-badge-halfday'
        else if (row.status === 'On Leave') badgeClass = 'status-badge-leave'
        return <span className={`status-badge ${badgeClass}`}>{row.status}</span>
      }
    }
  ]

  // Reset list history filters
  const handleClearFilters = () => {
    setHistorySearch('')
    setHistoryStartDate('')
    setHistoryEndDate(getLocalTodayString())
    showToast('Filters cleared.', 'info')
  }

  // Get Initials for Employee Avatar Mockup
  const getInitials = (name) => {
    if (!name) return 'EE'
    return name
      .split(' ')
      .map(word => word[0])
      .slice(0, 2)
      .join('')
      .toUpperCase()
  }

  if (loading) {
    return (
      <div className="attendance-page flex-center" style={{ minHeight: '60vh' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <div className="spinner"></div>
          <span style={{ color: 'var(--color-secondary)', fontWeight: 600 }}>Loading attendance panel details...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="attendance-page">
      {/* Page Header */}
      <header className="attendance-header">
        <div>
          <div className="attendance-breadcrumb">
            <span>HR</span>
            <ChevronRight size={14} />
            <span className="attendance-breadcrumb__active">Attendance</span>
          </div>
          <h1 className="attendance-title">Attendance Roster</h1>
          <p className="attendance-subtitle">
            Manage daily check-ins on a department basis, log work status, and track monthly records.
          </p>
        </div>
      </header>

      {/* KPI Stats Panel */}
      <section className="attendance-kpi-grid">
        <article className="attendance-kpi-card" style={{ '--card-accent': '#2563EB', '--card-bg': '#EFF6FF' }}>
          <div className="attendance-kpi-card__top">
            <div className="attendance-kpi-card__icon" style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}>
              <Users size={18} />
            </div>
            <span className="attendance-kpi-card__title">Roster Size</span>
          </div>
          <span className="attendance-kpi-card__value">{stats.total}</span>
        </article>

        <article className="attendance-kpi-card" style={{ '--card-accent': '#16A34A', '--card-bg': '#F0FDF4' }}>
          <div className="attendance-kpi-card__top">
            <div className="attendance-kpi-card__icon" style={{ backgroundColor: '#F0FDF4', color: '#16A34A' }}>
              <UserCheck size={18} />
            </div>
            <span className="attendance-kpi-card__title">Present</span>
          </div>
          <span className="attendance-kpi-card__value">{stats.present}</span>
        </article>

        <article className="attendance-kpi-card" style={{ '--card-accent': '#DC2626', '--card-bg': '#FEF2F2' }}>
          <div className="attendance-kpi-card__top">
            <div className="attendance-kpi-card__icon" style={{ backgroundColor: '#FEF2F2', color: '#DC2626' }}>
              <XCircle size={18} />
            </div>
            <span className="attendance-kpi-card__title">Absent</span>
          </div>
          <span className="attendance-kpi-card__value">{stats.absent}</span>
        </article>

        <article className="attendance-kpi-card" style={{ '--card-accent': '#0284C7', '--card-bg': '#F0F9FF' }}>
          <div className="attendance-kpi-card__top">
            <div className="attendance-kpi-card__icon" style={{ backgroundColor: '#F0F9FF', color: '#0284C7' }}>
              <Calendar size={18} />
            </div>
            <span className="attendance-kpi-card__title">Leave/Half Day</span>
          </div>
          <span className="attendance-kpi-card__value">{stats.leave + stats.halfDay}</span>
        </article>
      </section>

      {/* Main Panel Tabs Navigation */}
      <nav className="attendance-tabs">
        <button
          className={`attendance-tab-btn ${activeTab === 'mark' ? 'attendance-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('mark')}
        >
          <CalendarDays size={18} />
          <span>Mark Attendance</span>
        </button>
        <button
          className={`attendance-tab-btn ${activeTab === 'history' ? 'attendance-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('history')}
        >
          <RotateCcw size={18} />
          <span>Attendance History</span>
        </button>
      </nav>

      {/* TAB 1: MARK ATTENDANCE */}
      {activeTab === 'mark' && (
        <section className="attendance-section">
          {/* Controls Bar */}
          <div className="attendance-controls">
            <div className="attendance-controls__left">
              <label style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-primary)' }}>Roster Date:</label>
              <div className="date-picker-wrapper">
                <Calendar size={16} className="date-picker-icon" />
                <input
                  type="date"
                  className="date-picker-input"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>
            </div>

            {!isSavedDate && employees.length > 0 && (
              <button
                className="save-attendance-btn"
                onClick={() => setIsConfirmSaveOpen(true)}
              >
                <CheckCircle2 size={16} />
                <span>Save Attendance</span>
              </button>
            )}
            
            {isSavedDate && (
              <button
                className="save-attendance-btn"
                disabled
              >
                <Lock size={16} />
                <span>Roster Locked</span>
              </button>
            )}
          </div>

          {/* Status Alert Banners */}
          {isSavedDate ? (
            <div className="attendance-banner attendance-banner--locked">
              <Lock size={18} />
              <div>
                <strong>Locked Record:</strong> Daily attendance records for <strong>{formatDate(selectedDate)}</strong> have already been submitted and locked. You can review the values below, but modifications are restricted.
              </div>
            </div>
          ) : (
            <div className="attendance-banner attendance-banner--info">
              <ShieldAlert size={18} />
              <div>
                <strong>Draft Mode:</strong> Marking attendance for <strong>{formatDate(selectedDate)}</strong>. Ensure each employee has their check-in status mapped properly, then click "Save Attendance" at the top right to lock the roster.
              </div>
            </div>
          )}

          {/* Department-Grouped Employee Lists */}
          {Object.keys(groupedEmployees).length === 0 ? (
            <div className="dept-group flex-center" style={{ padding: '40px', color: 'var(--color-secondary)' }}>
              No employees are registered in the system. Go to the Employees directory to add records.
            </div>
          ) : (
            Object.keys(groupedEmployees).map((deptId) => {
              const deptGroup = groupedEmployees[deptId]
              const isCollapsed = !!collapsedDepts[deptId]
              const theme = getDeptTheme(deptGroup.name)

              return (
                <div key={deptId} className="dept-group">
                  {/* Department Accordion Header */}
                  <div className="dept-group__header" onClick={() => toggleDept(deptId)}>
                    <div className="dept-group__title-wrapper">
                      <div
                        className="dept-group__icon-container"
                        style={{ backgroundColor: theme.bg, color: theme.color }}
                      >
                        <Users size={16} />
                      </div>
                      <span className="dept-group__title">{deptGroup.name}</span>
                    </div>

                    <div className="dept-group__meta">
                      <span className="dept-group__count">
                        {deptGroup.employees.length} {deptGroup.employees.length === 1 ? 'Employee' : 'Employees'}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`dept-group__chevron ${isCollapsed ? '' : 'dept-group__chevron--rotated'}`}
                      />
                    </div>
                  </div>

                  {/* Department Employees List */}
                  {!isCollapsed && (
                    <div className="dept-group__content">
                      {deptGroup.employees.map((emp) => {
                        const status = tempAttendance[emp.id] || 'Present'

                        return (
                          <div
                            key={emp.id}
                            className={`employee-attendance-row ${
                              isSavedDate ? 'employee-attendance-row--locked' : ''
                            }`}
                          >
                            {/* Employee Avatar & Details */}
                            <div className="emp-profile-col">
                              <div className="emp-avatar">{getInitials(emp.full_name)}</div>
                              <div className="emp-details">
                                <span className="emp-name">{emp.full_name}</span>
                                <span className="emp-id-sub">{emp.employee_id}</span>
                              </div>
                            </div>

                            {/* Designation Column */}
                            <div className="emp-desig-col">
                              <span className="emp-designation">{emp.designation || 'Staff'}</span>
                            </div>

                            {/* Attendance Selector Segment Controls */}
                            <div className="emp-status-selector">
                              <button
                                type="button"
                                className={`status-opt-btn status-opt-btn--present ${
                                  status === 'Present' ? 'status-opt-btn--active' : ''
                                }`}
                                onClick={() => handleStatusChange(emp.id, 'Present')}
                                disabled={isSavedDate}
                                title="Mark Present"
                              >
                                <CheckCircle2 size={14} style={{ display: status === 'Present' ? 'inline' : 'none' }} />
                                <span>Present</span>
                              </button>

                              <button
                                type="button"
                                className={`status-opt-btn status-opt-btn--absent ${
                                  status === 'Absent' ? 'status-opt-btn--active' : ''
                                }`}
                                onClick={() => handleStatusChange(emp.id, 'Absent')}
                                disabled={isSavedDate}
                                title="Mark Absent"
                              >
                                <XCircle size={14} style={{ display: status === 'Absent' ? 'inline' : 'none' }} />
                                <span>Absent</span>
                              </button>

                              <button
                                type="button"
                                className={`status-opt-btn status-opt-btn--halfday ${
                                  status === 'Half Day' ? 'status-opt-btn--active' : ''
                                }`}
                                onClick={() => handleStatusChange(emp.id, 'Half Day')}
                                disabled={isSavedDate}
                                title="Mark Half Day"
                              >
                                <Clock size={14} style={{ display: status === 'Half Day' ? 'inline' : 'none' }} />
                                <span>Half</span>
                              </button>

                              <button
                                type="button"
                                className={`status-opt-btn status-opt-btn--leave ${
                                  status === 'On Leave' ? 'status-opt-btn--active' : ''
                                }`}
                                onClick={() => handleStatusChange(emp.id, 'On Leave')}
                                disabled={isSavedDate}
                                title="Mark On Leave"
                              >
                                <Plane size={14} style={{ display: status === 'On Leave' ? 'inline' : 'none' }} />
                                <span>Leave</span>
                              </button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })
          )}

          {/* Bottom Notice Line */}
          <footer className="notice-line">
            <Info size={14} style={{ color: 'var(--color-primary)' }} />
            <span>Notice: Once daily attendance has been saved, the roster locks. Saved records cannot be updated or overwritten.</span>
          </footer>
        </section>
      )}

      {/* TAB 2: ATTENDANCE HISTORY & CALENDAR */}
      {activeTab === 'history' && (
        <section className="attendance-section">
          {/* History Mode Controller & Filters */}
          <div className="history-controls">
            <div className="history-controls__top">
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--color-primary)' }}>History Analytics</h3>
              
              <div className="history-view-toggle">
                <button
                  className={`history-toggle-btn ${historyViewMode === 'calendar' ? 'history-toggle-btn--active' : ''}`}
                  onClick={() => setHistoryViewMode('calendar')}
                >
                  <Grid size={16} />
                  <span>Calendar View</span>
                </button>
                <button
                  className={`history-toggle-btn ${historyViewMode === 'list' ? 'history-toggle-btn--active' : ''}`}
                  onClick={() => setHistoryViewMode('list')}
                >
                  <List size={16} />
                  <span>Table View</span>
                </button>
              </div>
            </div>

            {/* List filters row, only displayed in List View Mode */}
            {historyViewMode === 'list' && (
              <div className="filter-inputs-row">
                <div className="search-input-wrapper">
                  <Search size={16} />
                  <input
                    type="text"
                    placeholder="Search by employee name or ID..."
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                  />
                </div>

                <div className="date-range-group">
                  <div className="date-picker-wrapper">
                    <input
                      type="date"
                      className="date-picker-input"
                      value={historyStartDate}
                      onChange={(e) => setHistoryStartDate(e.target.value)}
                    />
                  </div>
                  <span className="date-range-sep">to</span>
                  <div className="date-picker-wrapper">
                    <input
                      type="date"
                      className="date-picker-input"
                      value={historyEndDate}
                      onChange={(e) => setHistoryEndDate(e.target.value)}
                    />
                  </div>
                </div>

                {(historySearch || historyStartDate || historyEndDate !== getLocalTodayString()) && (
                  <button className="clear-filters-btn" onClick={handleClearFilters}>
                    <RotateCcw size={14} />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* MODE A: CALENDAR VIEW */}
          {historyViewMode === 'calendar' && (
            <div className="calendar-container">
              {/* Calendar Navigator Bar */}
              <div className="calendar-header">
                <span className="calendar-nav-title">
                  {monthsList[calendarMonth]} {calendarYear}
                </span>

                <div className="calendar-nav-actions">
                  <div className="calendar-selects">
                    <select
                      className="calendar-select"
                      value={calendarMonth}
                      onChange={(e) => setCalendarMonth(parseInt(e.target.value))}
                    >
                      {monthsList.map((m, idx) => (
                        <option key={idx} value={idx}>{m}</option>
                      ))}
                    </select>

                    <select
                      className="calendar-select"
                      value={calendarYear}
                      onChange={(e) => setCalendarYear(parseInt(e.target.value))}
                    >
                      {yearsList.map((y) => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                  </div>

                  <button className="calendar-nav-btn" onClick={handlePrevMonth} title="Previous Month">
                    <ChevronLeft size={18} />
                  </button>
                  <button className="calendar-nav-btn" onClick={handleNextMonth} title="Next Month">
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

              {/* Day Headers */}
              <div className="calendar-grid">
                {daysOfWeek.map((day) => (
                  <div key={day} className="calendar-weekday">
                    {day}
                  </div>
                ))}

                {/* Day Cells Grid */}
                {calendarCells.map((cell, idx) => {
                  if (cell.isPadding) {
                    return <div key={cell.key} className="calendar-day calendar-day--outside" />
                  }

                  const stats = attendanceSummaryMap[cell.dateKey]
                  const isToday = cell.dateKey === getLocalTodayString()

                  return (
                    <div
                      key={cell.key}
                      className={`calendar-day ${isToday ? 'calendar-day--today' : ''}`}
                      onClick={() => handleCalendarDayClick(cell.dateKey)}
                    >
                      <span className="calendar-day__number">{cell.day}</span>
                      
                      {stats ? (
                        <div className="calendar-day__stats">
                          {stats.Present > 0 && (
                            <div className="cal-stat-indicator cal-stat-indicator--present">
                              <span>P: {stats.Present}</span>
                            </div>
                          )}
                          {stats.Absent > 0 && (
                            <div className="cal-stat-indicator cal-stat-indicator--absent">
                              <span>A: {stats.Absent}</span>
                            </div>
                          )}
                          {stats.HalfDay > 0 && (
                            <div className="cal-stat-indicator cal-stat-indicator--halfday">
                              <span>H: {stats.HalfDay}</span>
                            </div>
                          )}
                          {stats.OnLeave > 0 && (
                            <div className="cal-stat-indicator cal-stat-indicator--leave">
                              <span>L: {stats.OnLeave}</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="calendar-day__empty-dot">No logs</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* MODE B: TABLE VIEW */}
          {historyViewMode === 'list' && (
            <div className="history-table-card">
              <DataTable
                columns={listColumns}
                data={listTableData}
                itemsPerPage={10}
                emptyMessage="No historical attendance records matches the active filters."
              />
            </div>
          )}
        </section>
      )}

      {/* Confirmation modal before locking the attendance */}
      <ConfirmDialog
        isOpen={isConfirmSaveOpen}
        onClose={() => setIsConfirmSaveOpen(false)}
        onConfirm={handleSaveAttendance}
        title="Confirm Daily Roster Submission"
        message={`Are you sure you want to save attendance for ${formatDate(selectedDate)}? Under database configurations, saved daily attendance records are locked and cannot be updated or modified.`}
        confirmText="Save & Lock Roster"
        cancelText="Review Draft"
        isLoading={submitting}
      />
    </div>
  )
}
