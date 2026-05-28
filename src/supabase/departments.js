import { supabase } from './client'

export async function getAllDepartments() {
  const { data, error } = await supabase
    .from('departments')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function addDepartment(data) {
  const { data: newDept, error } = await supabase
    .from('departments')
    .insert([data])
    .select()

  if (error) throw error
  return newDept
}

export async function updateDepartment(id, data) {
  const { data: updatedDept, error } = await supabase
    .from('departments')
    .update(data)
    .eq('id', id)
    .select()

  if (error) throw error
  return updatedDept
}

export async function deleteDepartment(id) {
  const { error } = await supabase
    .from('departments')
    .delete()
    .eq('id', id)

  if (error) throw error
}
