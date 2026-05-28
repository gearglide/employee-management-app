import React, { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { getPayrollByEmployee } from '../../supabase/payroll'
import { useToast } from '../../components/Toast'
import { Wallet, TrendingUp, Download } from 'lucide-react'
import './MySalary.css'

export default function MySalary() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [payroll, setPayroll] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user?.employeeDbId) {
      fetchPayroll()
    }
  }, [user])

  async function fetchPayroll() {
    setLoading(true)
    try {
      const data = await getPayrollByEmployee(user.employeeDbId)
      setPayroll(data || [])
    } catch (err) {
      console.error('Error fetching payroll:', err)
    } finally {
      setLoading(false)
    }
  }

  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ]

  const monthFullNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return '—'
    return '₹' + new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  }

  // Calculations
  const totalEarned = payroll.reduce((sum, p) => sum + (parseFloat(p.net_salary) || 0), 0)
  const avgSalary = payroll.length > 0 ? totalEarned / payroll.length : 0

  // Export payroll history to CSV
  const handleExportCSV = () => {
    if (payroll.length === 0) {
      showToast('No payroll records to export', 'error')
      return
    }

    const headers = ['Month', 'Year', 'Base Salary', 'Days Present', 'Deductions', 'Net Salary']
    const rows = payroll.map(p => [
      monthFullNames[p.month - 1],
      p.year,
      p.base_salary,
      p.days_present,
      p.deductions,
      p.net_salary
    ])

    // Build CSV content
    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.map(val => `"${val}"`).join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `payroll_history_${user?.employeeId || 'employee'}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    showToast('Payroll history exported successfully.', 'success')
  }

  // Download individual text payslip
  const handleDownloadPayslip = (p) => {
    const content = `
=========================================
          WORKSYNC PRO - PAYSLIP
=========================================
Employee Name : ${user?.fullName || '—'}
Employee ID   : ${user?.employeeId || '—'}
Designation   : ${user?.designation || '—'}
Department    : ${user?.departmentName || '—'}
Month/Year    : ${monthFullNames[p.month - 1]} ${p.year}
-----------------------------------------
Base Salary   : ${formatCurrency(p.base_salary)}
Days Present  : ${p.days_present}
Deductions    : -${formatCurrency(p.deductions)}
-----------------------------------------
Net Salary    : ${formatCurrency(p.net_salary)}
=========================================
Generated on  : ${new Date().toLocaleDateString()}
Disclaimer: This is a system-generated payslip 
and does not require a signature.
`
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `payslip_${monthFullNames[p.month - 1]}_${p.year}.txt`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    showToast(`Payslip downloaded for ${monthFullNames[p.month - 1]} ${p.year}.`, 'success')
  }

  return (
    <div className="my-salary-container">
      
      {/* Header Section */}
      <div className="my-salary-header">
        <div className="header-left">
          <h1 className="my-salary-title">My Salary</h1>
          <p className="my-salary-subtitle">Review your earning history and compensation details.</p>
        </div>
        <button className="salary-export-btn" onClick={handleExportCSV}>
          <Download size={16} />
          <span>Export Year</span>
        </button>
      </div>

      {/* Stats Cards Row */}
      <div className="my-salary-stats-row">
        
        {/* Card 1: Total Earned */}
        <div className="my-salary-stat-card">
          <div className="stat-card-header-row">
            <Wallet size={18} className="stat-card-icon" />
            <span className="stat-card-label">Total Earned (YTD)</span>
          </div>
          <div className="stat-card-value">
            {loading ? '...' : formatCurrency(totalEarned)}
          </div>
          <div className="stat-card-badge-row">
            <span className="stat-card-badge">
              <span className="badge-arrow">↗</span> +4.2% from last year
            </span>
          </div>
        </div>

        {/* Card 2: Average Monthly Salary */}
        <div className="my-salary-stat-card">
          <div className="stat-card-header-row">
            <TrendingUp size={18} className="stat-card-icon" />
            <span className="stat-card-label">Average Monthly Salary</span>
          </div>
          <div className="stat-card-value">
            {loading ? '...' : formatCurrency(avgSalary)}
          </div>
          <div className="stat-card-subtext-row">
            <span className="stat-card-subtext">Based on trailing {payroll.length} months</span>
          </div>
        </div>

      </div>

      {/* Salary History Card */}
      <div className="my-salary-card salary-history-card">
        <h3 className="salary-history-title">Salary History</h3>
        
        <div className="salary-table-wrapper">
          {loading ? (
            <div className="salary-empty-state">Loading salary history...</div>
          ) : payroll.length === 0 ? (
            <div className="salary-empty-state">No salary records available yet.</div>
          ) : (
            <table className="salary-history-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Base Salary</th>
                  <th>Days Present</th>
                  <th>Deductions</th>
                  <th>Net Salary</th>
                  <th style={{ textAlign: 'center' }}>Payslip</th>
                </tr>
              </thead>
              <tbody>
                {payroll.map(p => (
                  <tr key={p.id}>
                    <td className="table-cell-month">{monthNames[p.month - 1]} {p.year}</td>
                    <td className="table-cell-base">{formatCurrency(p.base_salary)}</td>
                    <td className="table-cell-days">
                      <span className="days-present-pill">{p.days_present}</span>
                    </td>
                    <td className="table-cell-deductions">-{formatCurrency(p.deductions)}</td>
                    <td className="table-cell-net">{formatCurrency(p.net_salary)}</td>
                    <td className="table-cell-download">
                      <button 
                        className="payslip-download-btn"
                        onClick={() => handleDownloadPayslip(p)}
                        title="Download Payslip"
                      >
                        <Download size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

    </div>
  )
}
