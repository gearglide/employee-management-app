import React from 'react'
import { Link } from 'react-router-dom'
import { Users, ClipboardCheck, Banknote, CalendarClock, BarChart3, Clock, DollarSign } from 'lucide-react'
import './Landing.css'

export default function Landing() {
  return (
    <div className="landing">
      {/* ── Navbar ── */}
      <nav className="landing-nav">
        <img src="/WorkSync_Logo.png" alt="WorkSync Pro" className="landing-nav__logo" />
        <Link to="/signup" className="landing-nav__cta">Get Started</Link>
      </nav>

      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero__left">
          <h1 className="hero__title">
            Manage your{' '}
            <span className="hero__title-line">
              workforce,
              <svg className="hero__swoosh" viewBox="0 0 340 18" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
                <path d="M2 12C50 4 120 2 170 6C220 10 280 14 338 6" stroke="#1B3A6B" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.5"/>
                <path d="M2 14C60 6 140 3 190 8C240 13 300 16 338 8" stroke="#3B6DC6" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.6"/>
              </svg>
            </span>
            effortlessly.
          </h1>

          <div className="hero__badge">
            <span className="hero__badge-label">New:</span> Advanced Analytics
          </div>

          <div className="hero__actions">
            <Link to="/signup" className="btn btn--primary btn--lg">Get Started</Link>
            <Link to="/signin" className="btn btn--outline btn--lg">Learn More</Link>
          </div>
        </div>

        <div className="hero__right">
          <div className="hero__dashboard-card">
            <p className="dashboard__title">Dashboard</p>

            <div className="dashboard__stats">
              <div className="dashboard__stat">
                <div className="dashboard__stat-header">
                  <span className="dashboard__stat-label">Employees</span>
                  <Users size={16} className="dashboard__stat-icon" />
                </div>
                <span className="dashboard__stat-value">250</span>
              </div>
              <div className="dashboard__stat">
                <div className="dashboard__stat-header">
                  <span className="dashboard__stat-label">Attendance</span>
                  <Clock size={16} className="dashboard__stat-icon" />
                </div>
                <span className="dashboard__stat-value">98%</span>
              </div>
              <div className="dashboard__stat">
                <div className="dashboard__stat-header">
                  <span className="dashboard__stat-label">Payroll</span>
                  <DollarSign size={16} className="dashboard__stat-icon" />
                </div>
                <span className="dashboard__stat-value">$120k</span>
              </div>
            </div>

            <div className="dashboard__chart">
              <div className="chart__y-axis">
                <span>250</span><span>200</span><span>150</span><span>100</span><span>50</span><span>0</span>
              </div>
              <div className="chart__bars">
                {[
                  { month: 'Jan', values: [45, 55] },
                  { month: 'Feb', values: [75, 85] },
                  { month: 'Mar', values: [65, 90] },
                  { month: 'Apr', values: [55, 70] },
                  { month: 'May', values: [80, 95] },
                  { month: 'Jun', values: [95, 78] },
                  { month: 'Jul', values: [70, 60] },
                  { month: 'Aug', values: [88, 82] },
                  { month: 'Sep', values: [60, 90] },
                  { month: 'Oct', values: [50, 75] },
                  { month: 'Nov', values: [85, 92] },
                ].map((item) => (
                  <div className="chart__bar-group" key={item.month}>
                    <div className="chart__bar-container">
                      <div className="chart__bar chart__bar--light" style={{ height: `${item.values[0]}%` }}></div>
                      <div className="chart__bar chart__bar--dark" style={{ height: `${item.values[1]}%` }}></div>
                    </div>
                    <span className="chart__label">{item.month}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="features">
        <div className="features__grid">
          <div className="feature-card">
            <div className="feature-card__icon-wrap">
              <Users size={22} />
            </div>
            <h3 className="feature-card__title">Employee Management</h3>
            <p className="feature-card__desc">
              Maintain a centralized, secure database for all employee records, documents, and historical data.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-card__icon-wrap">
              <ClipboardCheck size={22} />
            </div>
            <h3 className="feature-card__title">Attendance Tracking</h3>
            <p className="feature-card__desc">
              Monitor daily attendance, working hours, and shifts with pinpoint accuracy and real-time reporting.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-card__icon-wrap">
              <Banknote size={22} />
            </div>
            <h3 className="feature-card__title">Payroll</h3>
            <p className="feature-card__desc">
              Automate salary calculations, deductions, and compliant disbursements seamlessly every cycle.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-card__icon-wrap">
              <CalendarClock size={22} />
            </div>
            <h3 className="feature-card__title">Leave Management</h3>
            <p className="feature-card__desc">
              Streamline time-off requests, approval workflows, and accrual balances with automated policies.
            </p>
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="how-it-works">
        <h2 className="how-it-works__title">How It Works</h2>
        <div className="how-it-works__steps">
          <div className="step">
            <div className="step__number step__number--outline">1</div>
            <h4 className="step__title">Register</h4>
            <p className="step__desc">Create your secure company profile and configure your organizational structure.</p>
          </div>
          <div className="step">
            <div className="step__number step__number--outline">2</div>
            <h4 className="step__title">Login</h4>
            <p className="step__desc">Access your personalized dashboard with enterprise-grade authentication.</p>
          </div>
          <div className="step">
            <div className="step__number step__number--filled">3</div>
            <h4 className="step__title">Manage</h4>
            <p className="step__desc">Oversee your entire workforce, automate workflows, and generate insights.</p>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="landing-footer">
        <div className="landing-footer__inner">
          <img src="/WorkSync_Logo.png" alt="WorkSync Pro" className="landing-footer__logo" />
          <div className="landing-footer__links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Contact Support</a>
          </div>
          <span className="landing-footer__copy">&copy; 2024 WorkSync Pro. All rights reserved.</span>
        </div>
      </footer>
    </div>
  )
}
