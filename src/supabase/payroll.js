import { supabase } from './client'

/**
 * Fetch payroll records for a specific month and year.
 * Returns enriched data joined with employees and departments.
 * @param {number} month - 1–12
 * @param {number} year - e.g. 2025
 */
export async function getPayrollByMonth(month, year) {
  const { data, error } = await supabase
    .from('payroll')
    .select('*')
    .eq('month', month)
    .eq('year', year)

  if (error) throw error
  return data || []
}

/**
 * Generate payroll for all employees for a given month/year.
 * Calculates net salary based on attendance data.
 *
 * Business Rules:
 * - Working days = calendar days in month excluding Sundays
 * - days_present = count of 'Present' + (count of 'Half Day' × 0.5)
 * - days_absent = working_days - days_present
 * - deductions = round((base_salary / 26) × days_absent, 2)
 * - net_salary = round(base_salary - deductions, 2)
 *
 * @param {number} month - 1–12
 * @param {number} year - e.g. 2025
 * @param {Array} employees - All employee records
 * @param {Array} attendanceRecords - All attendance records for the month
 */
export async function generatePayroll(month, year, employees, attendanceRecords) {
  // Calculate working days in the month (excluding Sundays)
  const daysInMonth = new Date(year, month, 0).getDate()
  let workingDays = 0
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month - 1, d)
    if (date.getDay() !== 0) { // 0 = Sunday
      workingDays++
    }
  }

  const payrollRecords = employees.map(emp => {
    const empAttendance = attendanceRecords.filter(a => a.employee_id === emp.id)

    const presentCount = empAttendance.filter(a => a.status === 'Present').length
    const halfDayCount = empAttendance.filter(a => a.status === 'Half Day').length
    const daysPresent = presentCount + (halfDayCount * 0.5)
    const daysAbsent = Math.max(workingDays - daysPresent, 0)

    const baseSalary = parseFloat(emp.base_salary) || 0
    const deductions = Math.round((baseSalary / 26) * daysAbsent * 100) / 100
    const netSalary = Math.round((baseSalary - deductions) * 100) / 100

    return {
      employee_id: emp.id,
      month,
      year,
      base_salary: baseSalary,
      days_present: daysPresent,
      days_absent: daysAbsent,
      deductions,
      net_salary: netSalary
    }
  })

  // Bulk insert all payroll records
  const { data, error } = await supabase
    .from('payroll')
    .insert(payrollRecords)
    .select()

  if (error) throw error
  return data
}

/**
 * Check if payroll already exists for a given month/year.
 * @param {number} month
 * @param {number} year
 * @returns {boolean}
 */
export async function checkPayrollExists(month, year) {
  const { data, error } = await supabase
    .from('payroll')
    .select('id')
    .eq('month', month)
    .eq('year', year)

  if (error) throw error
  return data && data.length > 0
}

/**
 * Fetch all payroll records for a specific employee.
 * @param {string} employeeId - UUID of the employee
 */
export async function getPayrollByEmployee(employeeId) {
  const { data, error } = await supabase
    .from('payroll')
    .select('*')
    .eq('employee_id', employeeId)
    .order('year', { ascending: false })
    .order('month', { ascending: false })

  if (error) throw error
  return data || []
}
