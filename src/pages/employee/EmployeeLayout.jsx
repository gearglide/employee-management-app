import React, { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import Header from '../../components/Header'
import './EmployeeLayout.css'

export default function EmployeeLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const location = useLocation()

  const getPageTitle = () => {
    const path = location.pathname
    if (path === '/employee') return 'Overview'
    if (path.includes('/employee/profile')) return 'My Profile'
    if (path.includes('/employee/attendance')) return 'My Attendance'
    if (path.includes('/employee/leaves')) return 'My Leaves'
    if (path.includes('/employee/salary')) return 'My Salary'
    return 'Dashboard'
  }

  return (
    <div className="emp-layout">
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)}
        role="employee"
      />
      
      <div className="emp-main">
        <Header 
          pageTitle={getPageTitle()}
          onMenuClick={() => setIsSidebarOpen(true)}
        />
        
        <main className="emp-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
