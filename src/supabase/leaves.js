import { supabase } from './client'

/**
 * Fetch all leave requests with joined employee data.
 * Returns leave requests ordered by applied_at descending (newest first).
 */
export async function getAllLeaveRequests() {
  const { data, error } = await supabase
    .from('leave_requests')
    .select('*')
    .order('applied_at', { ascending: false })

  if (error) throw error
  return data
}

/**
 * Update the status of a leave request (Approve or Reject).
 * Once updated, the status becomes final — no further changes allowed.
 * @param {string} leaveId - The UUID of the leave request
 * @param {string} newStatus - 'Approved' or 'Rejected'
 */
export async function updateLeaveStatus(leaveId, newStatus) {
  const { data, error } = await supabase
    .from('leave_requests')
    .update({ status: newStatus })
    .eq('id', leaveId)
    .select()

  if (error) throw error
  return data
}

/**
 * Insert a new leave request (used by employee self-service).
 * @param {object} leaveData - { employee_id, leave_type, from_date, to_date, reason }
 */
export async function createLeaveRequest(leaveData) {
  const { data, error } = await supabase
    .from('leave_requests')
    .insert([{
      employee_id: leaveData.employee_id,
      leave_type: leaveData.leave_type,
      from_date: leaveData.from_date,
      to_date: leaveData.to_date,
      reason: leaveData.reason,
      status: 'Pending'
    }])
    .select()

  if (error) throw error
  return data
}

/**
 * Fetch all leave requests for a specific employee.
 * @param {string} employeeId - UUID of the employee
 */
export async function getLeaveRequestsByEmployee(employeeId) {
  const { data, error } = await supabase
    .from('leave_requests')
    .select('*')
    .eq('employee_id', employeeId)
    .order('applied_at', { ascending: false })

  if (error) throw error
  return data
}
