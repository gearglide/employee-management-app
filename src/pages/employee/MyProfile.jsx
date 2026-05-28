import React, { useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import './MyProfile.css'

export default function MyProfile() {
  const { user, refreshUser } = useAuth()

  useEffect(() => {
    refreshUser()
  }, [])

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) return dateStr
    return new Intl.DateTimeFormat('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    }).format(date)
  }

  return (
    <div className="my-profile-container">
      <h1 className="my-profile-title">My Profile</h1>
      
      <div className="my-profile-card">
        {/* Left Side: Avatar & Name Card */}
        <div className="my-profile-left">
          <div className="my-profile-photo-box">
            <span>img</span>
          </div>
          <h2 className="my-profile-name">{user?.fullName || '—'}</h2>
          <p className="my-profile-designation">{user?.designation || '—'}</p>
          <div className="my-profile-status-wrapper">
            <span className="profile-status-badge">
              <span className="profile-status-dot"></span>
              Active Employee
            </span>
          </div>
        </div>

        {/* Vertical Divider */}
        <div className="my-profile-divider"></div>

        {/* Right Side: Grid of details */}
        <div className="my-profile-right">
          <div className="my-profile-details-grid">
            <div className="my-profile-field">
              <span className="my-profile-field-label">EMPLOYEE ID</span>
              <span className="my-profile-field-value">{user?.employeeId || '—'}</span>
            </div>
            
            <div className="my-profile-field">
              <span className="my-profile-field-label">FULL NAME</span>
              <span className="my-profile-field-value">{user?.fullName || '—'}</span>
            </div>

            <div className="my-profile-field">
              <span className="my-profile-field-label">DEPARTMENT</span>
              <span className="my-profile-field-value">{user?.departmentName || '—'}</span>
            </div>

            <div className="my-profile-field">
              <span className="my-profile-field-label">DESIGNATION</span>
              <span className="my-profile-field-value">{user?.designation || '—'}</span>
            </div>

            <div className="my-profile-field">
              <span className="my-profile-field-label">DATE OF JOINING</span>
              <span className="my-profile-field-value">{formatDate(user?.dateOfJoining)}</span>
            </div>

            <div className="my-profile-field">
              <span className="my-profile-field-label">EMAIL ADDRESS</span>
              <span className="my-profile-field-value">{user?.email || '—'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
