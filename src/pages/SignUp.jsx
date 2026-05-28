import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Users, CalendarDays, DollarSign, Star, EyeOff, Eye, User, Lock, Mail, ArrowRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { signUp } from '../supabase/auth'
import { getAllDepartments } from '../supabase/departments'
import { useToast } from '../components/Toast'
import './SignUp.css'

export default function SignUp() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [selectedRole, setSelectedRole] = useState('hr')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [departments, setDepartments] = useState([])
  const [selectedDept, setSelectedDept] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const navigate = useNavigate()
  const { user } = useAuth()
  const { showToast } = useToast()

  useEffect(() => {
    if (user) {
      navigate(user.role === 'hr' ? '/hr' : '/employee', { replace: true })
    }
  }, [user, navigate])

  useEffect(() => {
    async function loadDepartments() {
      try {
        const data = await getAllDepartments()
        setDepartments(data || [])
      } catch (err) {
        console.error('Failed to load departments:', err)
      }
    }
    loadDepartments()
  }, [])

  const validate = () => {
    const newErrors = {}
    if (!fullName.trim()) newErrors.fullName = 'Full name is required.'
    if (!email.trim()) {
      newErrors.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = 'Please enter a valid email address.'
    }
    if (!password) newErrors.password = 'Password is required.'
    else if (password.length < 8) newErrors.password = 'Password must be at least 8 characters.'
    if (!confirmPassword) newErrors.confirmPassword = 'Please confirm your password.'
    else if (password !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match.'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    try {
      await signUp(
        email.trim(),
        fullName.trim(),
        selectedDept || null,
        password,
        selectedRole
      )
      showToast('Account created! Redirecting to sign in...', 'success')
      setTimeout(() => navigate('/signin'), 1500)
    } catch (err) {
      showToast(err.message || 'Registration failed. Please try again.', 'error')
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

      {/* Right Panel — Sign Up Form */}
      <div className="auth-right">
        <div className="auth-card">
          {/* Tabs */}
          <div className="auth-tabs">
            <Link to="/signin" className="auth-tab">Sign In</Link>
            <Link to="/signup" className="auth-tab auth-tab--active">Sign Up</Link>
          </div>

          <div className="auth-card__header">
            <div className="auth-card__logo">
              <img src="/WorkSync_Logo.png" alt="WorkSync Pro Logo" className="auth-card__logo-img" />
            </div>
            <p className="auth-card__subtitle">Create your account to get started.</p>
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
                  id="signup-fullname"
                  type="text"
                  className="form-field__input"
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e) => { setFullName(e.target.value); setErrors(prev => ({...prev, fullName: ''})); }}
                />
              </div>
              {errors.fullName && <p className="form-field__error">{errors.fullName}</p>}
            </div>

            <div className="form-field">
              <div className="form-field__input-wrap">
                <Mail size={18} className="form-field__icon" />
                <input
                  id="signup-email"
                  type="email"
                  className="form-field__input"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErrors(prev => ({...prev, email: ''})); }}
                />
              </div>
              {errors.email && <p className="form-field__error">{errors.email}</p>}
            </div>

            <div className="form-field">
              <div className="form-field__input-wrap">
                <Lock size={18} className="form-field__icon" />
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-field__input"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setErrors(prev => ({...prev, password: ''})); }}
                />
                <button type="button" className="form-field__toggle" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>
              {errors.password && <p className="form-field__error">{errors.password}</p>}
            </div>

            <div className="form-field">
              <div className="form-field__input-wrap">
                <Lock size={18} className="form-field__icon" />
                <input
                  id="signup-confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  className="form-field__input"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); setErrors(prev => ({...prev, confirmPassword: ''})); }}
                />
                <button type="button" className="form-field__toggle" onClick={() => setShowConfirm(!showConfirm)}>
                  {showConfirm ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>
              {errors.confirmPassword && <p className="form-field__error">{errors.confirmPassword}</p>}
            </div>

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Account'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="auth-divider">
            <span className="auth-divider__line"></span>
            <span className="auth-divider__text">OR CONTINUE WITH</span>
            <span className="auth-divider__line"></span>
          </div>

          <button type="button" className="auth-google" disabled>
            <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
              <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z" fill="#34A853"/>
              <path d="M3.964 10.706A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.038l3.007-2.332z" fill="#FBBC05"/>
              <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.962L3.964 7.294C4.672 5.166 6.656 3.58 9 3.58z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          <p className="auth-switch">
            Already have an account? <Link to="/signin" className="auth-switch__link">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
