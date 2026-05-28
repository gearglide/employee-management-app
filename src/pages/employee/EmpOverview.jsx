import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  CalendarCheck, CalendarX, Clock, Wallet, ChevronRight, 
  FileText, Banknote, Eye, EyeOff, Megaphone
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../supabase/client'
import './EmpOverview.css'

export default function EmpOverview() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [stats, setStats] = useState({
    daysPresent: 0,
    totalWorkingDays: 0,
    daysAbsent: 0,
    onLeaveType: null,
    pendingLeaves: 0,
    netSalary: null,
    payday: null,
    attendanceProgress: 0
  })
  const [loading, setLoading] = useState(true)
  const [salaryVisible, setSalaryVisible] = useState(true)

  // Extract first name for the greeting
  const firstName = user?.fullName ? user.fullName.split(' ')[0] : 'User'

  // Time-aware greeting per project spec
  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour >= 5 && hour < 12) return 'Good morning'
    if (hour >= 12 && hour < 17) return 'Good afternoon'
    if (hour >= 17 && hour < 21) return 'Good evening'
    return 'Good night'
  }

  useEffect(() => {
    if (user?.employeeDbId) {
      fetchEmployeeStats()
    }
  }, [user])

  async function fetchEmployeeStats() {
    setLoading(true)
    try {
      const now = new Date()
      const currentMonth = now.getMonth() + 1 // 1-12
      const currentYear = now.getFullYear()

      // Build date range for current month
      const monthStart = `${currentYear}-${String(currentMonth).padStart(2, '0')}-01`
      const lastDay = new Date(currentYear, currentMonth, 0).getDate()
      const monthEnd = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`

      // Calculate working days in current month (excluding Sundays)
      let workingDays = 0
      for (let d = 1; d <= lastDay; d++) {
        const date = new Date(currentYear, currentMonth - 1, d)
        if (date.getDay() !== 0) workingDays++
      }

      // 1. Fetch this month's attendance for this employee
      const { data: attendanceData, error: attErr } = await supabase
        .from('attendance')
        .select('*')
        .eq('employee_id', user.employeeDbId)
        .gte('date', monthStart)
        .lte('date', monthEnd)

      if (attErr) throw attErr

      const attendance = attendanceData || []
      const presentCount = attendance.filter(a => a.status === 'Present').length
      const halfDayCount = attendance.filter(a => a.status === 'Half Day').length
      const daysPresent = presentCount + (halfDayCount * 0.5)
      const absentCount = attendance.filter(a => a.status === 'Absent').length

      // Find active leave type for display
      const leaveRecords = attendance.filter(a => a.status === 'On Leave' || a.status === 'Half Day')

      // 2. Fetch pending leave requests for this employee
      const { data: leavesData, error: leavesErr } = await supabase
        .from('leave_requests')
        .select('*')
        .eq('employee_id', user.employeeDbId)
        .eq('status', 'Pending')

      if (leavesErr) throw leavesErr
      const pendingLeavesCount = leavesData ? leavesData.length : 0

      // Get latest pending leave type for badge display
      let activeLeaveType = null
      if (leavesData && leavesData.length > 0) {
        activeLeaveType = leavesData[0].leave_type
      }

      // 3. Fetch payroll for current month
      const { data: payrollData, error: payrollErr } = await supabase
        .from('payroll')
        .select('*')
        .eq('employee_id', user.employeeDbId)
        .eq('month', currentMonth)
        .eq('year', currentYear)

      if (payrollErr) throw payrollErr

      let netSalary = null
      if (payrollData && payrollData.length > 0) {
        netSalary = payrollData[0].net_salary
      } else {
        // Estimate from base_salary
        const baseSalary = parseFloat(user.baseSalary) || 0
        if (baseSalary > 0) {
          const daysAbsent = Math.max(workingDays - daysPresent, 0)
          const deductions = Math.round((baseSalary / 26) * daysAbsent * 100) / 100
          netSalary = Math.round((baseSalary - deductions) * 100) / 100
        }
      }

      // Calculate payday (last day of current month)
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      const payday = `${monthNames[currentMonth - 1]} ${lastDay}`

      // Attendance progress percentage
      const todayDate = now.getDate()
      let elapsedWorkingDays = 0
      for (let d = 1; d <= todayDate; d++) {
        const date = new Date(currentYear, currentMonth - 1, d)
        if (date.getDay() !== 0) elapsedWorkingDays++
      }
      const progress = elapsedWorkingDays > 0 ? Math.round((daysPresent / elapsedWorkingDays) * 100) : 0

      setStats({
        daysPresent,
        totalWorkingDays: elapsedWorkingDays,
        daysAbsent: absentCount,
        onLeaveType: activeLeaveType,
        pendingLeaves: pendingLeavesCount,
        netSalary,
        payday,
        attendanceProgress: Math.min(progress, 100)
      })

    } catch (err) {
      console.error('Error fetching employee stats:', err)
    } finally {
      setLoading(false)
    }
  }

  // Format salary as Indian Rupees
  const formatSalary = (amount) => {
    if (amount === null || amount === undefined) return '—'
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  }

  return (
    <div className="emp-overview">
      {/* Welcome Section */}
      <section className="emp-welcome" id="emp-welcome-section">
        <h1 className="emp-welcome__title">
          {getGreeting()}, {firstName}.
        </h1>
        <p className="emp-welcome__subtitle">
          Here is your professional summary for the current pay period.
        </p>
      </section>

      {/* Stat Cards Row */}
      <section className="emp-stats" id="emp-stats-section">
        {/* Days Present Card */}
        <div className="emp-stat-card emp-stat-card--present" id="stat-days-present">
          <div className="emp-stat-card__header">
            <div className="emp-stat-card__icon emp-stat-card__icon--present">
              <CalendarCheck size={20} />
            </div>
            <span className="emp-stat-card__label">Days Present</span>
          </div>
          <div className="emp-stat-card__body">
            <div className="emp-stat-card__value-row">
              <span className="emp-stat-card__value">
                {loading ? '...' : Math.floor(stats.daysPresent)}
              </span>
              <span className="emp-stat-card__sub-value">
                / {loading ? '...' : stats.totalWorkingDays} days
              </span>
            </div>
            <div className="emp-stat-card__progress">
              <div 
                className="emp-stat-card__progress-fill emp-stat-card__progress-fill--present"
                style={{ width: `${loading ? 0 : stats.attendanceProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Days Absent Card */}
        <div className="emp-stat-card emp-stat-card--absent" id="stat-days-absent">
          <div className="emp-stat-card__header">
            <div className="emp-stat-card__icon emp-stat-card__icon--absent">
              <CalendarX size={20} />
            </div>
            <span className="emp-stat-card__label">Days Absent</span>
          </div>
          <div className="emp-stat-card__body">
            <div className="emp-stat-card__value-row">
              <span className="emp-stat-card__value">
                {loading ? '...' : stats.daysAbsent}
              </span>
              <span className="emp-stat-card__sub-value">this month</span>
            </div>
            {stats.onLeaveType && (
              <span className="emp-stat-card__badge">{stats.onLeaveType.toUpperCase()} LEAVE</span>
            )}
          </div>
        </div>

        {/* Pending Requests Card */}
        <div className="emp-stat-card emp-stat-card--pending" id="stat-pending-requests">
          <div className="emp-stat-card__header">
            <div className="emp-stat-card__icon emp-stat-card__icon--pending">
              <Clock size={20} />
            </div>
            <span className="emp-stat-card__label">Pending Requests</span>
          </div>
          <div className="emp-stat-card__body">
            <div className="emp-stat-card__value-row">
              <span className="emp-stat-card__value">
                {loading ? '...' : stats.pendingLeaves}
              </span>
              <span className="emp-stat-card__sub-value">awaiting approval</span>
            </div>
            <button 
              className="emp-stat-card__action-link" 
              onClick={() => navigate('/employee/leaves')}
              id="btn-view-requests"
            >
              View Request <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Net Salary Card */}
        <div className="emp-stat-card emp-stat-card--salary" id="stat-net-salary">
          <div className="emp-stat-card__header">
            <div className="emp-stat-card__icon emp-stat-card__icon--salary">
              <Wallet size={20} />
            </div>
            <span className="emp-stat-card__label">Net Salary (Est)</span>
          </div>
          <div className="emp-stat-card__body">
            <div className="emp-stat-card__value-row emp-stat-card__salary-row">
              <span className="emp-stat-card__value">
                {loading ? '...' : (
                  salaryVisible ? (
                    <>₹ <span className="emp-stat-card__salary-amount">{formatSalary(stats.netSalary)}</span></>
                  ) : (
                    '₹ ••••••'
                  )
                )}
              </span>
            </div>
            <div className="emp-stat-card__salary-meta">
              <span className="emp-stat-card__payday">Payday: {stats.payday || '—'}</span>
              <button 
                className="emp-stat-card__toggle-salary"
                onClick={() => setSalaryVisible(!salaryVisible)}
                aria-label={salaryVisible ? 'Hide salary' : 'Show salary'}
                id="btn-toggle-salary"
              >
                {salaryVisible ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions & Announcements Row */}
      <section className="emp-bottom-row" id="emp-bottom-section">
        {/* Quick Actions */}
        <div className="emp-quick-actions" id="emp-quick-actions">
          <h2 className="emp-section-title">Quick Actions</h2>
          <div className="emp-quick-actions__list">
            <button 
              className="emp-quick-action" 
              onClick={() => navigate('/employee/attendance')}
              id="action-clock-in"
            >
              <div className="emp-quick-action__icon">
                <Clock size={20} />
              </div>
              <span className="emp-quick-action__label">Clock In/Out</span>
              <ChevronRight size={18} className="emp-quick-action__arrow" />
            </button>
            <button 
              className="emp-quick-action" 
              onClick={() => navigate('/employee/leaves')}
              id="action-request-time-off"
            >
              <div className="emp-quick-action__icon">
                <FileText size={20} />
              </div>
              <span className="emp-quick-action__label">Request Time Off</span>
              <ChevronRight size={18} className="emp-quick-action__arrow" />
            </button>
            <button 
              className="emp-quick-action" 
              onClick={() => navigate('/employee/salary')}
              id="action-view-payslips"
            >
              <div className="emp-quick-action__icon">
                <Banknote size={20} />
              </div>
              <span className="emp-quick-action__label">View Payslips</span>
              <ChevronRight size={18} className="emp-quick-action__arrow" />
            </button>
          </div>
        </div>

        {/* Company Announcements */}
        <div className="emp-announcements" id="emp-announcements">
          <h2 className="emp-section-title">Company Announcements</h2>
          <div className="emp-announcements__list">
            <div className="emp-announcement">
              <div className="emp-announcement__avatar emp-announcement__avatar--blue">
                <Megaphone size={16} />
              </div>
              <div className="emp-announcement__content">
                <div className="emp-announcement__header">
                  <h4 className="emp-announcement__title">Q3 Townhall Meeting Scheduled</h4>
                  <span className="emp-announcement__time">2 hours ago</span>
                </div>
                <p className="emp-announcement__text">
                  Please join us next Friday at 10 AM EST for our quarterly townhall meeting. We will be discussing recent achievements, Q4 goals, and introducing new team...
                </p>
              </div>
            </div>
            <div className="emp-announcement">
              <div className="emp-announcement__avatar emp-announcement__avatar--teal">
                <Megaphone size={16} />
              </div>
              <div className="emp-announcement__content">
                <div className="emp-announcement__header">
                  <h4 className="emp-announcement__title">Annual Benefits Enrollment Open</h4>
                  <span className="emp-announcement__time">Yesterday</span>
                </div>
                <p className="emp-announcement__text">
                  Open enrollment for the upcoming year's health and wellness benefits is now available through the HR portal. Please review your current plans and make any...
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
