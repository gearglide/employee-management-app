import { supabase } from './client'

export async function signUp(email, fullName, departmentId, password, role = 'employee') {
  const normalizedEmail = email.toLowerCase().trim()

  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: normalizedEmail,
    password
  })

  if (authError) throw authError

  if (authData.user) {
    const { error: insertError } = await supabase.from('employees').insert([{
      employee_id: normalizedEmail,
      full_name: fullName,
      department_id: departmentId,
      role: role,
      auth_user_id: authData.user.id,
      date_of_joining: new Date().toISOString().split('T')[0]
    }])

    if (insertError) throw insertError
  }

  return authData
}

export async function signIn(email, password, role) {
  let normalizedEmail = email.toLowerCase().trim()
  if (!normalizedEmail.includes('@')) {
    if (normalizedEmail.startsWith('emp-')) {
      normalizedEmail = `${normalizedEmail}@worksync.com`
    } else if (normalizedEmail.match(/^\d+$/)) {
      normalizedEmail = `emp-${normalizedEmail}@worksync.com`
    } else {
      normalizedEmail = `${normalizedEmail}@worksync.com`
    }
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: normalizedEmail,
    password
  })

  if (error) throw error

  const { data: userData, error: userError } = await supabase
    .from('employees')
    .select('role')
    .eq('auth_user_id', data.user.id)
    .single()

  if (userError) throw userError

  if (userData.role !== role) {
    await signOut()
    throw new Error('Incorrect role selected. Please choose the correct account type.')
  }

  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function getSession() {
  const { data: { session }, error } = await supabase.auth.getSession()
  if (error) throw error
  return session
}
