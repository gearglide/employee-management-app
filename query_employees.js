const { createClient } = require('@supabase/supabase-js');
const supabaseUrl = 'https://eellpewkwlmukadgdvrp.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVlbGxwZXdrd2xtdWthZGdkdnJwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk4NDU2NzUsImV4cCI6MjA5NTQyMTY3NX0.M6N70r7wAv8mhaVPVvgYcgqBmc2yTjg9YCG5JU2KdG4';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function main() {
  const depts = await supabase.from('departments').select('*');
  console.log('Departments:', depts.data || depts.error);
  
  const emps = await supabase.from('employees').select('*');
  console.log('Employees:', emps.data || emps.error);
}
main();
