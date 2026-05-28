import React, { createContext, useContext, useState, useEffect, useRef } from 'react'
import { supabase } from '../supabase/client'
import { getSession, signOut as authSignOut } from '../supabase/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const initializedRef = useRef(false)

  async function fetchUserProfile(authUser) {
    if (!authUser) {
      setUser(null)
      return
    }

    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .eq('auth_user_id', authUser.id)
        .single()

      if (error || !data) {
        console.warn('No employee profile found for user:', authUser.id, error?.message)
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
    } catch (err) {
      console.error('Failed to fetch user profile:', err)
      setUser(null)
    }
  }

  useEffect(() => {
    let isMounted = true

    const restoreSession = async () => {
      try {
        const session = await getSession()
        if (isMounted && session?.user) {
          await fetchUserProfile(session.user)
        }
      } catch (err) {
        console.error('Failed to restore session:', err)
      } finally {
        if (isMounted) {
          initializedRef.current = true
          setLoading(false)
        }
      }
    }

    restoreSession()

    // Safety timeout — force loading=false after 5s to prevent infinite blank screen
    const safetyTimeout = setTimeout(() => {
      if (isMounted && loading) {
        console.warn('Auth initialization timed out, forcing loading=false')
        setLoading(false)
      }
    }, 5000)

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!isMounted) return
        if (session?.user) {
          // Don't await — fire-and-forget to avoid deadlocking the auth client's internal lock.
          // signInWithPassword may wait for this callback to complete before resolving,
          // so awaiting a DB query here would create a circular wait.
          fetchUserProfile(session.user)
            .catch(err => {
              console.error('Auth state change profile fetch error:', err)
              if (isMounted) setUser(null)
            })
            .finally(() => {
              if (isMounted) setLoading(false)
            })
        } else {
          setUser(null)
          setLoading(false)
        }
      }
    )

    return () => {
      isMounted = false
      clearTimeout(safetyTimeout)
      subscription.unsubscribe()
    }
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
