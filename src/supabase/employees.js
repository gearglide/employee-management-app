import { supabase } from './client'

const isMock = !import.meta.env.VITE_SUPABASE_URL || 
  import.meta.env.VITE_SUPABASE_URL === 'https://placeholder.supabase.co' || 
  import.meta.env.VITE_SUPABASE_URL.includes('placeholder')

export async function getEmployees() {
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function addEmployee(data) {
  if (isMock) {
    // 1. Check if employee_id already exists in mock auth to prevent duplicates
    const users = JSON.parse(localStorage.getItem('peopledesk_mock_auth_users') || '[]')
    const email = `${data.employee_id.toLowerCase()}@peopledesk.app`
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error(`Employee ID "${data.employee_id}" already exists.`)
    }

    // 2. Generate a mock auth user without signing them in (keeps HR signed in)
    const authUserId = 'mock-user-' + Math.random().toString(36).substr(2, 9)
    users.push({
      id: authUserId,
      email,
      password: data.password || 'welcome123'
    })
    localStorage.setItem('peopledesk_mock_auth_users', JSON.stringify(users))

    // 3. Create the employee record linked to the new auth user
    const employeeRecord = {
      employee_id: data.employee_id,
      full_name: data.full_name,
      department_id: data.department_id,
      designation: data.designation,
      base_salary: parseFloat(data.base_salary) || 0,
      date_of_joining: data.date_of_joining,
      role: 'employee',
      auth_user_id: authUserId
    }

    const { data: newEmp, error: insertError } = await supabase
      .from('employees')
      .insert([employeeRecord])
      .select()

    if (insertError) {
      // Rollback auth user creation on database error
      const filteredUsers = users.filter(u => u.id !== authUserId)
      localStorage.setItem('peopledesk_mock_auth_users', JSON.stringify(filteredUsers))
      throw insertError
    }

    return newEmp
  } else {
    // Real Supabase insert
    // Note: Since client-side signUp automatically logs in, HR accounts in production
    // would invoke a Supabase Edge function for creating users admin-side.
    // As a client-side database insert, we write:
    const { data: newEmp, error } = await supabase
      .from('employees')
      .insert([{
        employee_id: data.employee_id,
        full_name: data.full_name,
        department_id: data.department_id,
        designation: data.designation,
        base_salary: parseFloat(data.base_salary) || 0,
        date_of_joining: data.date_of_joining,
        role: 'employee'
      }])
      .select()

    if (error) throw error
    return newEmp
  }
}

export async function updateEmployee(id, data) {
  if (isMock) {
    // Update password in mock auth if a new password was provided
    if (data.password && data.auth_user_id) {
      const users = JSON.parse(localStorage.getItem('peopledesk_mock_auth_users') || '[]')
      const userIndex = users.findIndex(u => u.id === data.auth_user_id)
      if (userIndex !== -1) {
        users[userIndex].password = data.password
        localStorage.setItem('peopledesk_mock_auth_users', JSON.stringify(users))
      }
    }
  }

  const updatePayload = {
    employee_id: data.employee_id,
    full_name: data.full_name,
    department_id: data.department_id,
    designation: data.designation,
    base_salary: parseFloat(data.base_salary) || 0,
    date_of_joining: data.date_of_joining
  }

  const { data: updatedEmp, error } = await supabase
    .from('employees')
    .update(updatePayload)
    .eq('id', id)
    .select()

  if (error) throw error
  return updatedEmp
}

export async function deleteEmployee(id, authUserId) {
  if (isMock && authUserId) {
    // Delete corresponding mock auth credentials
    const users = JSON.parse(localStorage.getItem('peopledesk_mock_auth_users') || '[]')
    const filteredUsers = users.filter(u => u.id !== authUserId)
    localStorage.setItem('peopledesk_mock_auth_users', JSON.stringify(filteredUsers))
  }

  const { error } = await supabase
    .from('employees')
    .delete()
    .eq('id', id)

  if (error) throw error
}
