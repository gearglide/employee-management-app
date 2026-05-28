import React from 'react'
import { Search, Bell, CircleHelp, Settings, Menu } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './Header.css'

export default function Header({ pageTitle, onMenuClick }) {
  const { user } = useAuth()

  // Generate initials from full name, e.g., "Alex Rivera" -> "AR"
  const getInitials = (name) => {
    if (!name) return 'HR'
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
  }

  const roleName = user?.role === 'hr' ? 'HR Administrator' : 'Employee'

  return (
    <header className="header">
      <div className="header__left">
        <button className="header__menu-btn" onClick={onMenuClick}>
          <Menu size={24} />
        </button>
        <div className="header__title">
          <span className="text-muted">Home /</span> <span className="header__title-active">{pageTitle}</span>
        </div>
      </div>

      <div className="header__center">
        <div className="header__search">
          <Search size={18} className="header__search-icon" />
          <input 
            type="text" 
            placeholder="Search anything..." 
            className="header__search-input"
          />
          <div className="header__search-shortcut">
            <span className="cmd-key">⌘</span>K
          </div>
        </div>
      </div>

      <div className="header__right">
        <div className="header__actions">
          <button className="header__action-btn">
            <Bell size={20} />
          </button>
          <button className="header__action-btn">
            <CircleHelp size={20} />
          </button>
          <button className="header__btn-settings">
            Settings
          </button>
        </div>

        <div className="header__divider"></div>

        <div className="header__profile">
          <div className="header__profile-info">
            <span className="header__profile-name">{user?.fullName || 'Admin User'}</span>
            <span className="header__profile-role">{roleName}</span>
          </div>
          <div className="header__profile-avatar">
            {getInitials(user?.fullName)}
          </div>
        </div>
      </div>
    </header>
  )
}
