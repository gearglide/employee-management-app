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

function PublicRoute() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user) {
    return <Navigate to={user.role === 'hr' ? '/hr' : '/employee'} replace />
  }
  return <Outlet />
}

function ProtectedRoute({ allowedRole }) {
  const { user, loading } = useAuth()
  if (loading) return null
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
