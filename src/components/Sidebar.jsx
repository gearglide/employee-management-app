import React from 'react'
import { NavLink, Link } from 'react-router-dom'
import { 
  LayoutDashboard, Users, Building2, CalendarDays, Plane, Wallet, 
  LogOut, Plus, User, Clock, FileText, Banknote 
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './Sidebar.css'

const hrNavItems = [
  { to: '/hr', icon: LayoutDashboard, label: 'Overview', end: true },
  { to: '/hr/employees', icon: Users, label: 'Employees' },
  { to: '/hr/departments', icon: Building2, label: 'Departments' },
  { to: '/hr/attendance', icon: CalendarDays, label: 'Attendance' },
  { to: '/hr/leaves', icon: Plane, label: 'Leave' },
  { to: '/hr/payroll', icon: Wallet, label: 'Payroll' },
]

const employeeNavItems = [
  { to: '/employee', icon: LayoutDashboard, label: 'Overview', end: true },
  { to: '/employee/profile', icon: User, label: 'My Profile' },
  { to: '/employee/attendance', icon: CalendarDays, label: 'My Attendance' },
  { to: '/employee/leaves', icon: Plane, label: 'My Leaves' },
  { to: '/employee/salary', icon: Banknote, label: 'My Salary' },
]

export default function Sidebar({ isOpen, onClose, role }) {
  const { signOut } = useAuth()

  const navItems = role === 'hr' ? hrNavItems : employeeNavItems
  const homePath = role === 'hr' ? '/hr' : '/employee'
  const actionLabel = role === 'hr' ? 'New Request' : 'Apply Leave'

  return (
    <>
      {/* Mobile Backdrop */}
      <div 
        className={`sidebar-backdrop ${isOpen ? 'sidebar-backdrop--open' : ''}`}
        onClick={onClose}
      />

      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__header">
          <Link to={homePath} className="sidebar__brand">
            <img src="/WorkSync_Logo.png" alt="WorkSync Pro" className="sidebar__logo" />
          </Link>
        </div>

        <div className="sidebar__action">
          {role === 'hr' ? (
            <Link to="/hr/employees" className="sidebar__btn-new">
              <Plus size={18} />
              <span>{actionLabel}</span>
            </Link>
          ) : (
            <Link to="/employee/leaves" className="sidebar__btn-new">
              <Plus size={18} />
              <span>{actionLabel}</span>
            </Link>
          )}
        </div>

        <nav className="sidebar__nav">
          {navItems.map(({ to, icon: Icon, label, end }) => (
            <NavLink 
              key={to} 
              to={to} 
              end={end || false}
              className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
            >
              <Icon size={20} className="sidebar__icon" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__footer">
          <button onClick={signOut} className="sidebar__link sidebar__link--logout">
            <LogOut size={20} className="sidebar__icon" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  )
}
