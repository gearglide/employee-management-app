import React, { useState, useEffect } from 'react'
import { Plus, Search, Filter, Edit2, Trash2, SlidersHorizontal } from 'lucide-react'
import { getEmployees, addEmployee, updateEmployee, deleteEmployee } from '../../supabase/employees'
import { getAllDepartments } from '../../supabase/departments'
import { useToast } from '../../components/Toast'
import DataTable from '../../components/DataTable'
import Modal from '../../components/Modal'
import ConfirmDialog from '../../components/ConfirmDialog'
import './Employees.css'

export default function Employees() {
  const { showToast } = useToast()

  // Data States
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('')
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  // Modal & Dialog States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState(null)

  // Form States
  const [formData, setFormData] = useState({
    employee_id: '',
    full_name: '',
    department_id: '',
    designation: '',
    base_salary: '',
    date_of_joining: new Date().toISOString().split('T')[0],
    password: ''
  })
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    try {
      const [empData, deptData] = await Promise.all([
        getEmployees(),
        getAllDepartments()
      ])
      setEmployees(empData)
      setDepartments(deptData)
    } catch (err) {
      console.error('Error fetching employee page data:', err)
      showToast('Failed to fetch data.', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Formatting utility
  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) return dateStr
    
    // Format: "Mar 15, 2021"
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const day = String(date.getDate()).padStart(2, '0')
    const month = months[date.getMonth()]
    const year = date.getFullYear()
    return `${month} ${day}, ${year}`
  }

  // Filter & Search Logic
  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch = 
      emp.employee_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.full_name.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesDept = selectedDeptFilter ? emp.department_id === selectedDeptFilter : true

    return matchesSearch && matchesDept
  })

  // Form Validation
  const validateForm = (isEdit = false) => {
    const errors = {}
    if (!formData.employee_id.trim()) {
      errors.employee_id = 'Email or Employee ID is required.'
    } else if (!isEdit) {
      const val = formData.employee_id.trim()
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)
      const isEmpCode = /^EMP-\d+$/i.test(val)
      if (!isEmail && !isEmpCode) {
        errors.employee_id = 'Must be a valid email address or follow EMP-XXXX format.'
      }
    }

    if (!formData.full_name.trim()) {
      errors.full_name = 'Full name is required.'
    }

    if (!formData.department_id) {
      errors.department_id = 'Department is required.'
    }

    if (!formData.designation.trim()) {
      errors.designation = 'Designation is required.'
    }

    if (!formData.base_salary) {
      errors.base_salary = 'Base salary is required.'
    } else if (isNaN(formData.base_salary) || parseFloat(formData.base_salary) <= 0) {
      errors.base_salary = 'Base salary must be a positive number.'
    }

    if (!formData.date_of_joining) {
      errors.date_of_joining = 'Date of joining is required.'
    }

    if (!isEdit && !formData.password) {
      errors.password = 'Password is required for new employees.'
    } else if (formData.password && formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters.'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Modal actions
  const openAddModal = () => {
    setFormData({
      employee_id: '',
      full_name: '',
      department_id: '',
      designation: '',
      base_salary: '',
      date_of_joining: new Date().toISOString().split('T')[0],
      password: ''
    })
    setFormErrors({})
    setIsAddModalOpen(true)
  }

  const openEditModal = (emp) => {
    setSelectedEmployee(emp)
    setFormData({
      employee_id: emp.employee_id,
      full_name: emp.full_name,
      department_id: emp.department_id || '',
      designation: emp.designation || '',
      base_salary: emp.base_salary || '',
      date_of_joining: emp.date_of_joining || '',
      password: '' // Keep empty to indicate password change is optional
    })
    setFormErrors({})
    setIsEditModalOpen(true)
  }

  const openDeleteConfirm = (emp) => {
    setSelectedEmployee(emp)
    setIsDeleteConfirmOpen(true)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const handleAddSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm(false)) return

    setSubmitting(true)
    try {
      const rawId = formData.employee_id.trim()
      const isEmail = rawId.includes('@')
      const formattedId = isEmail ? rawId.toLowerCase() : rawId.toUpperCase()
      const submitData = {
        ...formData,
        employee_id: formattedId
      }
      await addEmployee(submitData)
      showToast('Employee added successfully.', 'success')
      setIsAddModalOpen(false)
      fetchData()
    } catch (err) {
      console.error(err)
      showToast(err.message || 'Failed to add employee.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm(true)) return

    setSubmitting(true)
    try {
      const rawId = formData.employee_id.trim()
      const isEmail = rawId.includes('@')
      const formattedId = isEmail ? rawId.toLowerCase() : rawId.toUpperCase()
      const submitData = {
        ...formData,
        employee_id: formattedId,
        auth_user_id: selectedEmployee.auth_user_id
      }
      await updateEmployee(selectedEmployee.id, submitData)
      showToast('Employee updated successfully.', 'success')
      setIsEditModalOpen(false)
      fetchData()
    } catch (err) {
      console.error(err)
      showToast(err.message || 'Failed to update employee.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteConfirm = async () => {
    setSubmitting(true)
    try {
      await deleteEmployee(selectedEmployee.id, selectedEmployee.auth_user_id)
      showToast('Employee deleted successfully.', 'success')
      setIsDeleteConfirmOpen(false)
      fetchData()
    } catch (err) {
      console.error(err)
      showToast('Failed to delete employee.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // Get department name
  const getDeptName = (deptId) => {
    const dept = departments.find(d => d.id === deptId)
    return dept ? dept.name : 'Unassigned'
  }

  // Table Columns Definition
  const columns = [
    {
      header: 'Employee ID',
      accessor: 'employee_id',
      width: '15%'
    },
    {
      header: 'Name',
      accessor: 'full_name',
      width: '25%'
    },
    {
      header: 'Department',
      render: (row) => getDeptName(row.department_id),
      width: '20%'
    },
    {
      header: 'Role', // This matches "ROLE" in design mock but holds designation
      accessor: 'designation',
      width: '20%'
    },
    {
      header: 'Joining Date',
      render: (row) => formatDate(row.date_of_joining),
      width: '12%'
    },
    {
      header: 'Actions',
      width: '8%',
      render: (row) => (
        <div className="table-actions">
          <button 
            className="action-btn action-btn--edit" 
            onClick={() => openEditModal(row)}
            aria-label="Edit employee"
          >
            <Edit2 size={16} />
          </button>
          <button 
            className="action-btn action-btn--delete" 
            onClick={() => openDeleteConfirm(row)}
            aria-label="Delete employee"
          >
            <Trash2 size={16} />
          </button>
        </div>
      )
    }
  ]

  return (
    <div className="employees-page">
      <div className="employees-header-section">
        <div className="employees-title-area">
          <h2 className="page-section-title">Manage and oversee all company personnel records.</h2>
        </div>
        
        <div className="employees-controls-area">
          <div className="employees-search-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by Name or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="employees-buttons">
            <button 
              className={`btn btn--outline filter-toggle-btn ${selectedDeptFilter ? 'filter-active' : ''}`}
              onClick={() => setIsFilterOpen(!isFilterOpen)}
            >
              <SlidersHorizontal size={16} />
              <span>Filter</span>
            </button>
            
            <button 
              className="btn btn--primary add-emp-btn"
              onClick={openAddModal}
            >
              <Plus size={16} />
              <span>Add Employee</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter panel */}
      {isFilterOpen && (
        <div className="filter-panel-card">
          <div className="filter-panel-header">
            <span className="filter-panel-title">Filter by Department</span>
            {selectedDeptFilter && (
              <button 
                className="clear-filter-btn" 
                onClick={() => setSelectedDeptFilter('')}
              >
                Clear Filter
              </button>
            )}
          </div>
          <div className="filter-options-grid">
            <button
              className={`filter-option-pill ${selectedDeptFilter === '' ? 'filter-option-pill--active' : ''}`}
              onClick={() => setSelectedDeptFilter('')}
            >
              All Departments
            </button>
            {departments.map((dept) => (
              <button
                key={dept.id}
                className={`filter-option-pill ${selectedDeptFilter === dept.id ? 'filter-option-pill--active' : ''}`}
                onClick={() => setSelectedDeptFilter(dept.id)}
              >
                {dept.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Table Section */}
      <DataTable
        columns={columns}
        data={filteredEmployees}
        itemsPerPage={10}
        loading={loading}
        emptyMessage={
          searchQuery || selectedDeptFilter
            ? 'No employees match your search criteria.'
            : 'No employees added yet. Click "+ Add Employee" to start.'
        }
      />

      {/* Mobile Card Layout (visible only on small screens) */}
      <div className="mobile-employee-cards">
        {loading ? (
          <div className="mobile-loading">
            <div className="spinner"></div>
            <span>Loading...</span>
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="mobile-empty">No employees found.</div>
        ) : (
          filteredEmployees.map((emp) => (
            <div key={emp.id} className="mobile-emp-card">
              <div className="mobile-emp-card__header">
                <div>
                  <h4 className="mobile-emp-card__name">{emp.full_name}</h4>
                  <span className="mobile-emp-card__id">{emp.employee_id}</span>
                </div>
                <div className="mobile-emp-card__actions">
                  <button className="action-btn action-btn--edit" onClick={() => openEditModal(emp)}>
                    <Edit2 size={16} />
                  </button>
                  <button className="action-btn action-btn--delete" onClick={() => openDeleteConfirm(emp)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="mobile-emp-card__body">
                <div className="mobile-emp-card__info-row">
                  <span className="mobile-emp-card__label">Department:</span>
                  <span className="mobile-emp-card__value">{getDeptName(emp.department_id)}</span>
                </div>
                <div className="mobile-emp-card__info-row">
                  <span className="mobile-emp-card__label">Designation:</span>
                  <span className="mobile-emp-card__value">{emp.designation}</span>
                </div>
                <div className="mobile-emp-card__info-row">
                  <span className="mobile-emp-card__label">Joining Date:</span>
                  <span className="mobile-emp-card__value">{formatDate(emp.date_of_joining)}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Employee Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Employee"
      >
        <form onSubmit={handleAddSubmit} className="employee-form">
          <div className="form-group-grid">
            <div className="form-group">
              <label htmlFor="add-employee_id">Email or Employee ID*</label>
              <input
                id="add-employee_id"
                name="employee_id"
                type="text"
                placeholder="e.g. john@gmail.com or EMP-1042"
                value={formData.employee_id}
                onChange={handleInputChange}
                className={formErrors.employee_id ? 'input-error' : ''}
              />
              {formErrors.employee_id && <span className="error-text">{formErrors.employee_id}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="add-full_name">Full Name*</label>
              <input
                id="add-full_name"
                name="full_name"
                type="text"
                placeholder="e.g. John Doe"
                value={formData.full_name}
                onChange={handleInputChange}
                className={formErrors.full_name ? 'input-error' : ''}
              />
              {formErrors.full_name && <span className="error-text">{formErrors.full_name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="add-department">Department*</label>
              <select
                id="add-department"
                name="department_id"
                value={formData.department_id}
                onChange={handleInputChange}
                className={formErrors.department_id ? 'input-error' : ''}
              >
                <option value="">Select Department</option>
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              {formErrors.department_id && <span className="error-text">{formErrors.department_id}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="add-designation">Designation*</label>
              <input
                id="add-designation"
                name="designation"
                type="text"
                placeholder="e.g. Senior Developer"
                value={formData.designation}
                onChange={handleInputChange}
                className={formErrors.designation ? 'input-error' : ''}
              />
              {formErrors.designation && <span className="error-text">{formErrors.designation}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="add-base_salary">Base Salary (₹/month)*</label>
              <input
                id="add-base_salary"
                name="base_salary"
                type="number"
                placeholder="e.g. 60000"
                value={formData.base_salary}
                onChange={handleInputChange}
                className={formErrors.base_salary ? 'input-error' : ''}
              />
              {formErrors.base_salary && <span className="error-text">{formErrors.base_salary}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="add-date_of_joining">Date of Joining*</label>
              <input
                id="add-date_of_joining"
                name="date_of_joining"
                type="date"
                value={formData.date_of_joining}
                onChange={handleInputChange}
                className={formErrors.date_of_joining ? 'input-error' : ''}
              />
              {formErrors.date_of_joining && <span className="error-text">{formErrors.date_of_joining}</span>}
            </div>

            <div className="form-group full-width">
              <label htmlFor="add-password">Login Password*</label>
              <input
                id="add-password"
                name="password"
                type="password"
                placeholder="Minimum 8 characters"
                value={formData.password}
                onChange={handleInputChange}
                className={formErrors.password ? 'input-error' : ''}
              />
              {formErrors.password && <span className="error-text">{formErrors.password}</span>}
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => setIsAddModalOpen(false)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
            >
              {submitting ? 'Adding...' : 'Add Employee'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Employee Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Employee Details"
      >
        <form onSubmit={handleEditSubmit} className="employee-form">
          <div className="form-group-grid">
            <div className="form-group">
              <label htmlFor="edit-employee_id">Employee ID*</label>
              <input
                id="edit-employee_id"
                name="employee_id"
                type="text"
                disabled // Cannot change employee_id once created
                value={formData.employee_id}
                className="input-disabled"
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-full_name">Full Name*</label>
              <input
                id="edit-full_name"
                name="full_name"
                type="text"
                placeholder="e.g. John Doe"
                value={formData.full_name}
                onChange={handleInputChange}
                className={formErrors.full_name ? 'input-error' : ''}
              />
              {formErrors.full_name && <span className="error-text">{formErrors.full_name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="edit-department">Department*</label>
              <select
                id="edit-department"
                name="department_id"
                value={formData.department_id}
                onChange={handleInputChange}
                className={formErrors.department_id ? 'input-error' : ''}
              >
                <option value="">Select Department</option>
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              {formErrors.department_id && <span className="error-text">{formErrors.department_id}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="edit-designation">Designation*</label>
              <input
                id="edit-designation"
                name="designation"
                type="text"
                placeholder="e.g. Senior Developer"
                value={formData.designation}
                onChange={handleInputChange}
                className={formErrors.designation ? 'input-error' : ''}
              />
              {formErrors.designation && <span className="error-text">{formErrors.designation}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="edit-base_salary">Base Salary (₹/month)*</label>
              <input
                id="edit-base_salary"
                name="base_salary"
                type="number"
                placeholder="e.g. 60000"
                value={formData.base_salary}
                onChange={handleInputChange}
                className={formErrors.base_salary ? 'input-error' : ''}
              />
              {formErrors.base_salary && <span className="error-text">{formErrors.base_salary}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="edit-date_of_joining">Date of Joining*</label>
              <input
                id="edit-date_of_joining"
                name="date_of_joining"
                type="date"
                value={formData.date_of_joining}
                onChange={handleInputChange}
                className={formErrors.date_of_joining ? 'input-error' : ''}
              />
              {formErrors.date_of_joining && <span className="error-text">{formErrors.date_of_joining}</span>}
            </div>

            <div className="form-group full-width">
              <label htmlFor="edit-password">Update Password</label>
              <input
                id="edit-password"
                name="password"
                type="password"
                placeholder="Leave blank to keep current password"
                value={formData.password}
                onChange={handleInputChange}
                className={formErrors.password ? 'input-error' : ''}
              />
              {formErrors.password && <span className="error-text">{formErrors.password}</span>}
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => setIsEditModalOpen(false)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
            >
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Employee Record"
        message={`Are you sure you want to delete ${selectedEmployee?.full_name || 'this employee'}? This will permanently remove their credentials and associated historical data (attendance, payroll, and leaves).`}
        confirmText="Delete permanently"
        isLoading={submitting}
      />
    </div>
  )
}
