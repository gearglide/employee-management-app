import React, { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../supabase/client'
import { getSession, signOut as authSignOut } from '../supabase/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  async function fetchUserProfile(authUser) {
    if (!authUser) {
      setUser(null)
      return
    }

    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .eq('auth_user_id', authUser.id)
      .single()

    if (error || !data) {
      setUser(null)
      return
    }

    let departmentName = ''
    if (data.department_id) {
      try {
        const { data: deptData } = await supabase
          .from('departments')
          .select('name')
          .eq('id', data.department_id)
          .single()
        if (deptData) {
          departmentName = deptData.name
        }
      } catch (err) {
        console.error('Failed to fetch department name:', err)
      }
    }

    setUser({
      id: authUser.id,
      email: authUser.email,
      employeeDbId: data.id,
      employeeId: data.employee_id,
      fullName: data.full_name,
      role: data.role,
      departmentId: data.department_id,
      departmentName,
      designation: data.designation,
      dateOfJoining: data.date_of_joining,
      baseSalary: data.base_salary
    })
  }

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const session = await getSession()
        if (session?.user) {
          await fetchUserProfile(session.user)
        }
      } catch (err) {
        console.error('Failed to restore session:', err)
      } finally {
        setLoading(false)
      }
    }

    restoreSession()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          await fetchUserProfile(session.user)
        } else {
          setUser(null)
        }
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const refreshUser = async () => {
    try {
      const session = await getSession()
      if (session?.user) {
        await fetchUserProfile(session.user)
      }
    } catch (err) {
      console.error('Failed to refresh user profile:', err)
    }
  }

  const handleSignOut = async () => {
    await authSignOut()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signOut: handleSignOut, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
