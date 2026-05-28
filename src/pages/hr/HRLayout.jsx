import React, { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import Header from '../../components/Header'
import './HRLayout.css'

export default function HRLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const location = useLocation()

  const getPageTitle = () => {
    const path = location.pathname
    if (path === '/hr') return 'Overview'
    if (path.includes('/hr/employees')) return 'Employees'
    if (path.includes('/hr/departments')) return 'Departments'
    if (path.includes('/hr/attendance')) return 'Attendance'
    if (path.includes('/hr/leaves')) return 'Leave'
    if (path.includes('/hr/payroll')) return 'Payroll'
    return 'Dashboard'
  }

  return (
    <div className="hr-layout">
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)}
        role="hr"
      />
      
      <div className="hr-main">
        <Header 
          pageTitle={getPageTitle()}
          onMenuClick={() => setIsSidebarOpen(true)}
        />
        
        <main className="hr-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
