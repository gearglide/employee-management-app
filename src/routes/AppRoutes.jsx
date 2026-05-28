import React from 'react'
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

import Landing from '../pages/Landing'
import SignIn from '../pages/SignIn'
import SignUp from '../pages/SignUp'

import HRLayout from '../pages/hr/HRLayout'
import HROverview from '../pages/hr/HROverview'
import Employees from '../pages/hr/Employees'
import Departments from '../pages/hr/Departments'
import Attendance from '../pages/hr/Attendance'
import Leaves from '../pages/hr/Leaves'
import Payroll from '../pages/hr/Payroll'

import EmployeeLayout from '../pages/employee/EmployeeLayout'
import EmpOverview from '../pages/employee/EmpOverview'
import MyProfile from '../pages/employee/MyProfile'
import MyAttendance from '../pages/employee/MyAttendance'
import MySalary from '../pages/employee/MySalary'
import MyLeaves from '../pages/employee/MyLeaves'

function LoadingScreen() {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      background: 'var(--color-surface, #F8F9FA)',
      flexDirection: 'column',
      gap: '16px'
    }}>
      <div style={{
        width: '40px',
        height: '40px',
        border: '3px solid var(--color-border, #E2E8F0)',
        borderTopColor: 'var(--color-primary, #1B3A6B)',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
      }} />
      <p style={{
        color: 'var(--color-on-surface-variant, #44474F)',
        fontSize: '14px',
        fontFamily: 'var(--font-body, sans-serif)'
      }}>Loading...</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

function PublicRoute() {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen />
  if (user) {
    return <Navigate to={user.role === 'hr' ? '/hr' : '/employee'} replace />
  }
  return <Outlet />
}

function ProtectedRoute({ allowedRole }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen />
  if (!user) return <Navigate to="/signin" replace />
  if (user.role !== allowedRole) {
    return <Navigate to={user.role === 'hr' ? '/hr' : '/employee'} replace />
  }
  return <Outlet />
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Landing />} />

        <Route element={<PublicRoute />}>
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
        </Route>

        {/* HR protected routes */}
        <Route element={<ProtectedRoute allowedRole="hr" />}>
          <Route element={<HRLayout />}>
            <Route path="/hr" element={<HROverview />} />
            <Route path="/hr/employees" element={<Employees />} />
            <Route path="/hr/departments" element={<Departments />} />
            <Route path="/hr/attendance" element={<Attendance />} />
            <Route path="/hr/leaves" element={<Leaves />} />
            <Route path="/hr/payroll" element={<Payroll />} />
          </Route>
        </Route>

        {/* Employee protected routes */}
        <Route element={<ProtectedRoute allowedRole="employee" />}>
          <Route element={<EmployeeLayout />}>
            <Route path="/employee" element={<EmpOverview />} />
            <Route path="/employee/profile" element={<MyProfile />} />
            <Route path="/employee/attendance" element={<MyAttendance />} />
            <Route path="/employee/salary" element={<MySalary />} />
            <Route path="/employee/leaves" element={<MyLeaves />} />
          </Route>
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

