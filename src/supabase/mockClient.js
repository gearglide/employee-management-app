class MockQueryBuilder {
  constructor(tableName) {
    this.tableName = tableName
    this.filters = []
    this.orderConfig = null
    this.isSingle = false
    this.operation = 'select' // select, insert, update, delete
    this.payload = null
    this.limitCount = undefined
  }

  select(columns = '*') {
    // select operation is default, this method is chainable
    return this
  }

  insert(data) {
    this.operation = 'insert'
    this.payload = data
    return this
  }

  update(data) {
    this.operation = 'update'
    this.payload = data
    return this
  }

  delete() {
    this.operation = 'delete'
    return this
  }

  eq(column, value) {
    this.filters.push({ column, value })
    return this
  }

  order(column, { ascending = true } = {}) {
    this.orderConfig = { column, ascending }
    return this
  }

  limit(count) {
    this.limitCount = count
    return this
  }

  single() {
    this.isSingle = true
    return this
  }

  async then(resolve, reject) {
    try {
      const result = await this.execute()
      return resolve(result)
    } catch (err) {
      if (reject) return reject(err)
      throw err
    }
  }

  async execute() {
    const key = `peopledesk_${this.tableName}`
    let data = JSON.parse(localStorage.getItem(key) || '[]')

    // Seed departments default if empty
    if (data.length === 0 && this.tableName === 'departments') {
      data = [
        { id: 'dept-1', dept_id: 'DEPT-HR', name: 'Human Resources', created_at: new Date(Date.now() - 3600000).toISOString() },
        { id: 'dept-2', dept_id: 'DEPT-ENG', name: 'Engineering', created_at: new Date(Date.now() - 7200000).toISOString() },
        { id: 'dept-3', dept_id: 'DEPT-MKT', name: 'Marketing', created_at: new Date().toISOString() }
      ]
      localStorage.setItem(key, JSON.stringify(data))
    }

    if (this.operation === 'select') {
      let filteredData = [...data]
      for (const filter of this.filters) {
        filteredData = filteredData.filter(item => {
          const itemVal = item[filter.column]
          // Support checking value string vs object ID
          if (itemVal === undefined) return false
          return String(itemVal).toLowerCase() === String(filter.value).toLowerCase()
        })
      }

      if (this.orderConfig) {
        const { column, ascending } = this.orderConfig
        filteredData.sort((a, b) => {
          const valA = a[column]
          const valB = b[column]
          if (valA < valB) return ascending ? -1 : 1
          if (valA > valB) return ascending ? 1 : -1
          return 0
        })
      }

      if (this.limitCount !== undefined) {
        filteredData = filteredData.slice(0, this.limitCount)
      }

      if (this.isSingle) {
        if (filteredData.length === 0) {
          return { data: null, error: { message: 'Not found', code: 'PGRST116' } }
        }
        return { data: filteredData[0], error: null }
      }

      return { data: filteredData, error: null }
    }

    if (this.operation === 'insert') {
      const rowsToInsert = Array.isArray(this.payload) ? this.payload : [this.payload]
      const insertedRows = rowsToInsert.map(row => {
        return {
          id: row.id || 'mock-id-' + Math.random().toString(36).substr(2, 9),
          created_at: new Date().toISOString(),
          ...row
        }
      })

      data = [...data, ...insertedRows]
      localStorage.setItem(key, JSON.stringify(data))

      return { data: Array.isArray(this.payload) ? insertedRows : insertedRows[0], error: null }
    }

    if (this.operation === 'update') {
      const updatedRows = []
      const newData = data.map(item => {
        let matches = true
        for (const filter of this.filters) {
          if (String(item[filter.column]).toLowerCase() !== String(filter.value).toLowerCase()) {
            matches = false
            break
          }
        }
        if (matches) {
          const updatedItem = { ...item, ...this.payload }
          updatedRows.push(updatedItem)
          return updatedItem
        }
        return item
      })

      localStorage.setItem(key, JSON.stringify(newData))
      return { data: this.isSingle ? updatedRows[0] || null : updatedRows, error: null }
    }

    if (this.operation === 'delete') {
      const remainingData = data.filter(item => {
        let matches = true
        for (const filter of this.filters) {
          if (String(item[filter.column]).toLowerCase() !== String(filter.value).toLowerCase()) {
            matches = false
            break
          }
        }
        return !matches
      })

      localStorage.setItem(key, JSON.stringify(remainingData))
      return { data: null, error: null }
    }

    return { data: null, error: new Error('Unsupported query operation') }
  }
}

const authListeners = new Set()

const triggerAuthChange = (event, session) => {
  for (const listener of authListeners) {
    listener(event, session)
  }
}

export const mockSupabase = {
  auth: {
    signUp: async ({ email, password }) => {
      const users = JSON.parse(localStorage.getItem('peopledesk_mock_auth_users') || '[]')
      const emailLower = email.toLowerCase()

      if (users.find(u => u.email.toLowerCase() === emailLower)) {
        return { data: { user: null }, error: new Error('User already exists') }
      }

      const newUser = {
        id: 'mock-user-' + Math.random().toString(36).substr(2, 9),
        email,
        password
      }

      users.push(newUser)
      localStorage.setItem('peopledesk_mock_auth_users', JSON.stringify(users))

      const session = { user: newUser, access_token: 'mock-token-xyz' }
      localStorage.setItem('peopledesk_mock_session', JSON.stringify(session))
      triggerAuthChange('SIGNED_IN', session)

      return { data: { user: newUser }, error: null }
    },

    signInWithPassword: async ({ email, password }) => {
      const emailLower = email.toLowerCase()
      const employeeId = emailLower.split('@')[0]
      const users = JSON.parse(localStorage.getItem('peopledesk_mock_auth_users') || '[]')
      let user = users.find(u => u.email.toLowerCase() === emailLower && u.password === password)

      // Handle default/seeded HR accounts if they match and aren't present
      const isDefaultHR = (
        (employeeId === 'hr-001' && password === 'admin123') ||
        (employeeId === 'admin' && password === 'admin123')
      )

      if (!user && isDefaultHR) {
        const mockUserId = employeeId === 'admin' ? 'mock-user-admin' : 'mock-user-hr001'
        const newUser = {
          id: mockUserId,
          email,
          password
        }
        users.push(newUser)
        localStorage.setItem('peopledesk_mock_auth_users', JSON.stringify(users))

        // Create the corresponding employees table entry
        const employees = JSON.parse(localStorage.getItem('peopledesk_employees') || '[]')
        const empId = employeeId === 'admin' ? 'ADMIN-001' : 'HR-001'
        if (!employees.find(e => e.auth_user_id === mockUserId)) {
          employees.push({
            id: 'mock-emp-' + employeeId,
            employee_id: empId,
            full_name: 'Admin HR',
            department_id: 'dept-1', // DEPT-HR
            designation: 'HR Manager',
            base_salary: 60000,
            date_of_joining: new Date().toISOString().split('T')[0],
            role: 'hr',
            auth_user_id: mockUserId,
            created_at: new Date().toISOString()
          })
          localStorage.setItem('peopledesk_employees', JSON.stringify(employees))
        }

        user = newUser
      }

      if (!user) {
        return { data: { user: null }, error: new Error('Invalid login credentials') }
      }

      const session = { user, access_token: 'mock-token-xyz' }
      localStorage.setItem('peopledesk_mock_session', JSON.stringify(session))
      triggerAuthChange('SIGNED_IN', session)

      return { data: { user }, error: null }
    },

    signOut: async () => {
      localStorage.removeItem('peopledesk_mock_session')
      triggerAuthChange('SIGNED_OUT', null)
      return { error: null }
    },

    getSession: async () => {
      const session = JSON.parse(localStorage.getItem('peopledesk_mock_session') || 'null')
      return { data: { session }, error: null }
    },

    onAuthStateChange: (cb) => {
      authListeners.add(cb)
      const session = JSON.parse(localStorage.getItem('peopledesk_mock_session') || 'null')
      cb(session ? 'SIGNED_IN' : 'SIGNED_OUT', session)

      return {
        data: {
          subscription: {
            unsubscribe: () => {
              authListeners.delete(cb)
            }
          }
        }
      }
    }
  },

  from: (tableName) => {
    return new MockQueryBuilder(tableName)
  }
}
