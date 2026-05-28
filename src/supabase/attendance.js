import { supabase } from './client'

/**
 * Fetch all attendance records for a specific date.
 * @param {string} date - Date formatted as YYYY-MM-DD
 */
export async function getAttendanceByDate(date) {
  const { data, error } = await supabase
    .from('attendance')
    .select('*')
    .eq('date', date)

  if (error) throw error
  return data
}

/**
 * Fetch all attendance records in the database.
 * Used for building full history calendar counts in memory.
 */
export async function getAllAttendance() {
  const { data, error } = await supabase
    .from('attendance')
    .select('*')

  if (error) throw error
  return data
}

/**
 * Save daily attendance records.
 * Once saved, they are locked on the client side per requirements.
 * @param {Array<{employee_id: string, date: string, status: string}>} records
 */
export async function saveAttendance(records) {
  const { data, error } = await supabase
    .from('attendance')
    .insert(records)
    .select()

  if (error) throw error
  return data
}

/**
 * Fetch all attendance records for a specific employee.
 * @param {string} employeeId - UUID of the employee
 */
export async function getAttendanceByEmployee(employeeId) {
  const { data, error } = await supabase
    .from('attendance')
    .select('*')
    .eq('employee_id', employeeId)
    .order('date', { ascending: false })

  if (error) throw error
  return data
}
