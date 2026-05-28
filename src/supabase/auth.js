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

  // Step 1: Authenticate with Supabase Auth
  const { data, error } = await supabase.auth.signInWithPassword({
    email: normalizedEmail,
    password
  })

  if (error) throw error
  if (!data?.user) throw new Error('Sign in failed — no user returned.')

  // Step 2: Verify employee role with a timeout to prevent hanging
  try {
    const roleCheck = supabase
      .from('employees')
      .select('role')
      .eq('auth_user_id', data.user.id)
      .single()

    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Role verification timed out. Please try again.')), 8000)
    )

    const { data: userData, error: userError } = await Promise.race([roleCheck, timeout])

    if (userError) {
      console.error('Role check error:', userError)
      await signOut()
      throw new Error('Could not verify your role. Please contact your administrator.')
    }

    if (userData.role !== role) {
      await signOut()
      throw new Error('Incorrect role selected. Please choose the correct account type.')
    }
  } catch (err) {
    // If it's our own thrown error, re-throw
    if (err.message.includes('Incorrect role') || err.message.includes('timed out') || err.message.includes('Could not verify')) {
      throw err
    }
    // For unexpected errors, sign out and re-throw
    console.error('Unexpected sign-in error:', err)
    try { await signOut() } catch (_) { /* ignore signOut errors */ }
    throw new Error('Sign in failed. Please try again.')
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
