import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Download, CheckSquare, Users, Building2, CalendarIcon, ChevronRight } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../supabase/client'
import './HROverview.css'

export default function HROverview() {
  const { user } = useAuth()
  const navigate = useNavigate()
  
  // States
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalDepartments: 0,
    pendingLeaves: 0,
    attendance: { present: 0, absent: 0, leave: 0 }
  })
  const [recentEmployees, setRecentEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)

  // Extract first name for the greeting
  const firstName = user?.fullName ? user.fullName.split(' ')[0] : 'Admin'

  useEffect(() => {
    fetchDashboardData()
  }, [])

  async function fetchDashboardData() {
    setLoading(true)
    try {
      // 1. Fetch departments
      const { data: deptData, error: deptErr } = await supabase
        .from('departments')
        .select('*')
      if (deptErr) throw deptErr
      setDepartments(deptData || [])

      // 2. Fetch employees
      const { data: empData, error: empErr } = await supabase
        .from('employees')
        .select('*')
      if (empErr) throw empErr
      const employeesList = empData || []

      // 3. Fetch leaves
      const { data: leavesData, error: leavesErr } = await supabase
        .from('leave_requests')
        .select('*')
      if (leavesErr) throw leavesErr
      const pendingLeavesCount = leavesData 
        ? leavesData.filter(l => l.status === 'Pending').length 
        : 0

      // 4. Fetch today's attendance
      const { data: attendanceData, error: attendanceErr } = await supabase
        .from('attendance')
        .select('*')
      if (attendanceErr) throw attendanceErr

      const todayStr = new Date().toISOString().split('T')[0]
      const todayAttendance = attendanceData 
        ? attendanceData.filter(a => a.date === todayStr) 
        : []

      const present = todayAttendance.filter(a => a.status === 'Present').length
      const absent = todayAttendance.filter(a => a.status === 'Absent').length
      const leave = todayAttendance.filter(a => a.status === 'On Leave' || a.status === 'Half Day').length

      // Update stats
      setStats({
        totalEmployees: employeesList.length,
        totalDepartments: deptData ? deptData.length : 0,
        pendingLeaves: pendingLeavesCount,
        attendance: { present, absent, leave }
      })

      // Get last 5 added employees
      const sortedEmployees = [...employeesList].sort((a, b) => {
        const dateB = new Date(b.created_at || b.date_of_joining)
        const dateA = new Date(a.created_at || a.date_of_joining)
        return dateB - dateA
      })
      setRecentEmployees(sortedEmployees.slice(0, 5))

    } catch (err) {
      console.error('Error fetching dashboard statistics:', err)
    } finally {
      setLoading(false)
    }
  }

  // Formatting utility
  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) return dateStr
    
    // Format: "Mar 15, 2021"
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const day = String(date.getDate()).padStart(2, '0')
    const month = months[date.getMonth()]
    const year = date.getFullYear()
    return `${month} ${day}, ${year}`
  }

  // Get department name
  const getDeptName = (deptId) => {
    const dept = departments.find(d => d.id === deptId)
    return dept ? dept.name : 'Unassigned'
  }

  return (
    <div className="hr-overview">
      {/* Welcome Section */}
      <section className="overview-header">
        <div className="overview-header__text">
          <h1 className="overview-header__title">Welcome back, {firstName}</h1>
          <p className="overview-header__subtitle">
            Manage your workforce activities and employee performance from one central dashboard.
          </p>
        </div>
        <div className="overview-header__actions">
          <button className="btn btn--outline btn--action" onClick={() => navigate('/hr/payroll')}>
            <Download size={18} />
            <span>Generate Payroll</span>
          </button>
          <button className="btn btn--primary btn--action" onClick={() => navigate('/hr/attendance')}>
            <CheckSquare size={18} />
            <span>Mark Attendance</span>
          </button>
        </div>
      </section>

      {/* Metrics Section */}
      <section className="metrics-grid">
        <div className="metric-card" onClick={() => navigate('/hr/employees')} style={{ cursor: 'pointer' }}>
          <div className="metric-card__header">
            <div className="metric-card__icon-wrapper bg-blue-50 text-blue-600">
              <Users size={20} />
            </div>
            {stats.totalEmployees > 0 && (
              <div className="metric-card__badge badge-success">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
                  <polyline points="17 6 23 6 23 12"></polyline>
                </svg>
                <span>Active</span>
              </div>
            )}
          </div>
          <div className="metric-card__content">
            <p className="metric-card__label">TOTAL EMPLOYEES</p>
            <h2 className="metric-card__value">{loading ? '...' : stats.totalEmployees}</h2>
          </div>
        </div>

        <div className="metric-card" onClick={() => navigate('/hr/departments')} style={{ cursor: 'pointer' }}>
          <div className="metric-card__header">
            <div className="metric-card__icon-wrapper bg-indigo-50 text-indigo-600">
              <Building2 size={20} />
            </div>
          </div>
          <div className="metric-card__content">
            <p className="metric-card__label">DEPARTMENTS</p>
            <h2 className="metric-card__value">{loading ? '...' : stats.totalDepartments}</h2>
          </div>
        </div>

        <div className="metric-card" onClick={() => navigate('/hr/leaves')} style={{ cursor: 'pointer' }}>
          <div className="metric-card__header">
            <div className="metric-card__icon-wrapper bg-orange-50 text-orange-500">
              <CalendarIcon size={20} />
            </div>
            {stats.pendingLeaves > 0 && (
              <div className="metric-card__badge badge-warning">
                Action Required
              </div>
            )}
          </div>
          <div className="metric-card__content">
            <p className="metric-card__label">PENDING LEAVES</p>
            <h2 className="metric-card__value">{loading ? '...' : stats.pendingLeaves}</h2>
          </div>
        </div>

        <div className="metric-card" onClick={() => navigate('/hr/attendance')} style={{ cursor: 'pointer' }}>
          <div className="metric-card__header">
            <div className="metric-card__icon-wrapper bg-green-50 text-green-600">
              <CheckSquare size={20} />
            </div>
          </div>
          <div className="metric-card__content">
            <p className="metric-card__label">TODAY'S ATTENDANCE</p>
            <div className="attendance-stats">
              <div className="attendance-stat">
                <span className="attendance-stat__value">{loading ? '...' : stats.attendance.present}</span>
                <span className="attendance-stat__label text-green-600">PRESENT</span>
              </div>
              <div className="attendance-stat">
                <span className="attendance-stat__value">{loading ? '...' : stats.attendance.absent}</span>
                <span className="attendance-stat__label text-red-500">ABSENT</span>
              </div>
              <div className="attendance-stat">
                <span className="attendance-stat__value">{loading ? '...' : stats.attendance.leave}</span>
                <span className="attendance-stat__label text-indigo-600">LEAVE</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Employees Table */}
      <section className="recent-employees">
        <div className="recent-employees__header">
          <div>
            <h3 className="recent-employees__title">Recent Employees Added</h3>
            <p className="recent-employees__subtitle">Showing the last 5 employees added to the system</p>
          </div>
          <button className="recent-employees__view-all" onClick={() => navigate('/hr/employees')}>
            View full directory <ChevronRight size={16} />
          </button>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>EMPLOYEE ID</th>
                <th>FULL NAME</th>
                <th>DEPARTMENT</th>
                <th>JOIN DATE</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="table-empty-state">
                    <p>Loading recent records...</p>
                  </td>
                </tr>
              ) : recentEmployees.length === 0 ? (
                <tr>
                  <td colSpan="5" className="table-empty-state">
                    <p>No employees added yet.</p>
                  </td>
                </tr>
              ) : (
                recentEmployees.map((emp) => (
                  <tr key={emp.id}>
                    <td>{emp.employee_id}</td>
                    <td>{emp.full_name}</td>
                    <td>{getDeptName(emp.department_id)}</td>
                    <td>{formatDate(emp.date_of_joining)}</td>
                    <td>
                      <span className="status-badge status-badge--active">Active</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
