import React, { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { getLeaveRequestsByEmployee, createLeaveRequest } from '../../supabase/leaves'
import { useToast } from '../../components/Toast'
import Modal from '../../components/Modal'
import './MyLeaves.css'

export default function MyLeaves() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [leaves, setLeaves] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    leave_type: 'Casual',
    from_date: '',
    to_date: '',
    reason: ''
  })

  useEffect(() => {
    if (user?.employeeDbId) fetchLeaves()
  }, [user])

  async function fetchLeaves() {
    setLoading(true)
    try {
      const data = await getLeaveRequestsByEmployee(user.employeeDbId)
      setLeaves(data || [])
    } catch (err) {
      console.error('Error fetching leaves:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.from_date || !form.to_date || !form.reason.trim()) {
      showToast('Please fill all fields', 'error')
      return
    }
    if (new Date(form.to_date) < new Date(form.from_date)) {
      showToast('To date must be on or after From date', 'error')
      return
    }

    setSubmitting(true)
    try {
      await createLeaveRequest({
        employee_id: user.employeeDbId,
        leave_type: form.leave_type,
        from_date: form.from_date,
        to_date: form.to_date,
        reason: form.reason.trim()
      })
      showToast('Leave request submitted', 'success')
      setShowModal(false)
      setForm({ leave_type: 'Casual', from_date: '', to_date: '', reason: '' })
      fetchLeaves()
    } catch (err) {
      showToast(err.message || 'Failed to submit leave request', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    const d = new Date(dateStr)
    return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(d)
  }

  const statusClass = (status) => {
    switch (status) {
      case 'Pending': return 'leaves-badge--pending'
      case 'Approved': return 'leaves-badge--approved'
      case 'Rejected': return 'leaves-badge--rejected'
      default: return ''
    }
  }

  const todayStr = new Date().toISOString().split('T')[0]

  return (
    <div className="my-leaves">
      <div className="my-leaves__header">
        <h2 className="my-leaves__title">My Leaves</h2>
        <button className="my-leaves__apply-btn" onClick={() => setShowModal(true)}>
          <Plus size={18} />
          <span>Apply for Leave</span>
        </button>
      </div>

      <div className="my-leaves__table-card">
        <div className="table-responsive">
          <table className="leaves-table">
            <thead>
              <tr>
                <th>LEAVE TYPE</th>
                <th>FROM</th>
                <th>TO</th>
                <th>REASON</th>
                <th>STATUS</th>
                <th>APPLIED</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="leaves-table__empty">Loading...</td></tr>
              ) : leaves.length === 0 ? (
                <tr><td colSpan="6" className="leaves-table__empty">You haven't applied for any leave yet.</td></tr>
              ) : (
                leaves.map(l => (
                  <tr key={l.id}>
                    <td>{l.leave_type}</td>
                    <td>{formatDate(l.from_date)}</td>
                    <td>{formatDate(l.to_date)}</td>
                    <td className="leaves-table__reason" title={l.reason}>
                      {l.reason && l.reason.length > 80 ? l.reason.substring(0, 80) + '...' : l.reason}
                    </td>
                    <td>
                      <span className={`leaves-badge ${statusClass(l.status)}`}>{l.status}</span>
                    </td>
                    <td>{formatDate(l.applied_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Apply Leave Modal */}
      {showModal && (
        <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Apply for Leave">
          <form className="leave-form" onSubmit={handleSubmit}>
            <div className="leave-form__field">
              <label>Leave Type</label>
              <select
                value={form.leave_type}
                onChange={e => setForm({ ...form, leave_type: e.target.value })}
              >
                <option value="Casual">Casual</option>
                <option value="Sick">Sick</option>
                <option value="Earned">Earned</option>
              </select>
            </div>
            <div className="leave-form__row">
              <div className="leave-form__field">
                <label>From Date</label>
                <input
                  type="date"
                  value={form.from_date}
                  min={todayStr}
                  onChange={e => setForm({ ...form, from_date: e.target.value })}
                />
              </div>
              <div className="leave-form__field">
                <label>To Date</label>
                <input
                  type="date"
                  value={form.to_date}
                  min={form.from_date || todayStr}
                  onChange={e => setForm({ ...form, to_date: e.target.value })}
                />
              </div>
            </div>
            <div className="leave-form__field">
              <label>Reason</label>
              <textarea
                rows="3"
                maxLength={300}
                value={form.reason}
                onChange={e => setForm({ ...form, reason: e.target.value })}
                placeholder="Describe your reason for leave..."
              />
              <span className="leave-form__char-count">{form.reason.length} / 300</span>
            </div>
            <div className="leave-form__actions">
              <button type="button" className="leave-form__cancel" onClick={() => setShowModal(false)}>Cancel</button>
              <button type="submit" className="leave-form__submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
