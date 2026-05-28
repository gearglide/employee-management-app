import { createClient } from '@supabase/supabase-js'
import { mockSupabase } from './mockClient'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const useMock = !supabaseUrl || supabaseUrl === 'https://placeholder.supabase.co' || supabaseUrl.includes('placeholder')

export const supabase = useMock
  ? mockSupabase
  : createClient(supabaseUrl, supabaseAnonKey)

