import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Users, CalendarDays, DollarSign, Star, EyeOff, Eye, User, Lock, Mail, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { signIn } from '../supabase/auth'
import { useToast } from '../components/Toast'
import './SignIn.css'

export default function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [selectedRole, setSelectedRole] = useState('hr')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const navigate = useNavigate()
  const { user } = useAuth()
  const { showToast } = useToast()

  useEffect(() => {
    if (user) {
      navigate(user.role === 'hr' ? '/hr' : '/employee', { replace: true })
    }
  }, [user, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.')
      return
    }

    setLoading(true)
    try {
      const data = await signIn(email.trim(), password, selectedRole)
      showToast('Signed in successfully!', 'success')
    } catch (err) {
      setError(err.message || 'Failed to sign in. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      {/* Left Panel */}
      <div className="auth-left">
        <div className="auth-left__glow"></div>
        <div className="auth-left__grid-pattern"></div>

        <div className="auth-left__content">
          <h1 className="auth-left__heading">
            Built for teams<br />that <span className="auth-left__accent">move fast</span>
          </h1>
          <p className="auth-left__sub">
            Streamline your workforce management<br />with powerful tools.
          </p>

          <ul className="auth-left__features">
            <li className="auth-left__feature">
              <span className="auth-left__feature-icon"><Users size={20} /></span>
              Manage employees
            </li>
            <li className="auth-left__feature">
              <span className="auth-left__feature-icon"><CalendarDays size={20} /></span>
              Track attendance
            </li>
            <li className="auth-left__feature">
              <span className="auth-left__feature-icon"><DollarSign size={20} /></span>
              Generate payroll
            </li>
          </ul>

          <div className="auth-left__trust">
            <Star size={16} />
            <span>Trusted by 500+ teams</span>
          </div>
        </div>
      </div>

      {/* Right Panel — Sign In Form */}
      <div className="auth-right">
        <div className="auth-card">
          {/* Tabs */}
          <div className="auth-tabs">
            <Link to="/signin" className="auth-tab auth-tab--active">Sign In</Link>
            <Link to="/signup" className="auth-tab">Sign Up</Link>
          </div>

          <div className="auth-card__header">
            <div className="auth-card__logo">
              <img src="/WorkSync_Logo.png" alt="WorkSync Pro Logo" className="auth-card__logo-img" />
            </div>
            <p className="auth-card__subtitle">Sign in to your account.</p>
          </div>

          {/* Role Selector */}
          <div className="role-selector">
            <p className="role-selector__label">Choose your account type</p>
            <div className="role-selector__options">
              <button
                type="button"
                className={`role-option ${selectedRole === 'hr' ? 'role-option--selected' : ''}`}
                onClick={() => setSelectedRole('hr')}
              >
                {selectedRole === 'hr' && <span className="role-option__check">✓</span>}
                <Users size={24} className="role-option__icon" />
                <span className="role-option__title">Company Admin</span>
                <span className="role-option__desc">Manage your team, settings, and billing.</span>
              </button>
              <button
                type="button"
                className={`role-option ${selectedRole === 'employee' ? 'role-option--selected' : ''}`}
                onClick={() => setSelectedRole('employee')}
              >
                {selectedRole === 'employee' && <span className="role-option__check">✓</span>}
                <User size={24} className="role-option__icon" />
                <span className="role-option__title">Employee</span>
                <span className="role-option__desc">Access your profile, attendance, and payslips.</span>
              </button>
            </div>
          </div>

          {/* Form */}
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <div className="form-field__input-wrap">
                <User size={18} className="form-field__icon" />
                <input
                  id="signin-email"
                  type="text"
                  className="form-field__input"
                  placeholder="User-Id"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="form-field">
              <div className="form-field__input-wrap">
                <Lock size={18} className="form-field__icon" />
                <input
                  id="signin-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-field__input"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  autoComplete="current-password"
                />
                <button type="button" className="form-field__toggle" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>
            </div>

            {error && <p className="auth-error">{error}</p>}

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account? <Link to="/signup" className="auth-switch__link">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
