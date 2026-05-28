-- ==========================================
-- WorkSync PRO — Supabase Database Schema
-- Order of creation: departments -> employees -> attendance -> leave_requests -> payroll
-- ==========================================

-- 1. Departments table (no dependencies)
create table departments (
  id         uuid primary key default gen_random_uuid(),
  dept_id    text unique not null,   -- Human-readable ID e.g. "DEPT-HR", "DEPT-ENG"
  name       text not null,          -- e.g. "Human Resources", "Engineering"
  created_at timestamptz default now()
);

-- 2. Employees table (depends on departments and auth.users)
create table employees (
  id              uuid primary key default gen_random_uuid(),
  employee_id     text unique not null,             -- e.g. "HR-001", "EMP-001"
  full_name       text not null,
  department_id   uuid references departments(id) on delete set null,
  designation     text,                             -- e.g. "HR Manager", "Software Engineer"
  base_salary     numeric default 0,                -- Monthly salary in INR
  date_of_joining date,
  role            text check (role in ('employee', 'hr')) default 'employee',
  auth_user_id    uuid references auth.users(id) on delete cascade,
  created_at      timestamptz default now()
);

-- 3. Attendance table (depends on employees)
create table attendance (
  id          uuid primary key default gen_random_uuid(),
  employee_id uuid references employees(id) on delete cascade,
  date        date not null,
  status      text check (status in ('Present', 'Absent', 'On Leave', 'Half Day')),
  unique(employee_id, date)   -- Only one record per employee per day
);

-- 4. Leave Requests table (depends on employees)
create table leave_requests (
  id          uuid primary key default gen_random_uuid(),
  employee_id uuid references employees(id) on delete cascade,
  leave_type  text check (leave_type in ('Casual', 'Sick', 'Earned')),
  from_date   date not null,
  to_date     date not null,
  reason      text,
  status      text check (status in ('Pending', 'Approved', 'Rejected')) default 'Pending',
  applied_at  timestamptz default now()
);

-- 5. Payroll table (depends on employees)
create table payroll (
  id           uuid primary key default gen_random_uuid(),
  employee_id  uuid references employees(id) on delete cascade,
  month        int not null,            -- 1–12
  year         int not null,
  base_salary  numeric,                 -- Snapshot of salary at time of generation
  days_present int,                     -- Count from attendance table
  days_absent  int,                     -- Count from attendance table
  deductions   numeric,                 -- (base_salary / 26) * days_absent
  net_salary   numeric,                 -- base_salary - deductions
  generated_at timestamptz default now(),
  unique(employee_id, month, year)     -- One payroll record per employee per month
);

-- ==========================================
-- Enable Row Level Security (RLS)
-- ==========================================
alter table departments enable row level security;
alter table employees enable row level security;
alter table attendance enable row level security;
alter table leave_requests enable row level security;
alter table payroll enable row level security;

-- ==========================================
-- Row Level Security (RLS) Policies
-- ==========================================

-- DEPARTMENTS POLICIES
-- Anyone can read departments (required for unauthenticated signup page)
create policy "Anyone can read departments" on departments
  for select using (true);

-- Only HR can manage departments
create policy "HR manages departments" on departments
  for all using (
    exists (
      select 1 from employees e 
      where e.auth_user_id = auth.uid() and e.role = 'hr'
    )
  );

-- EMPLOYEES POLICIES
-- HR can view all employees
create policy "HR reads all employees" on employees
  for select using (
    exists (
      select 1 from employees e 
      where e.auth_user_id = auth.uid() and e.role = 'hr'
    )
  );

-- Employees can read their own employee record
create policy "Employee reads own record" on employees
  for select using (auth_user_id = auth.uid());

-- HR has full access (insert/update/delete) on employee records
create policy "HR full access to employees" on employees
  for all using (
    exists (
      select 1 from employees e 
      where e.auth_user_id = auth.uid() and e.role = 'hr'
    )
  );

-- Allow authenticated users to insert their own employee record during signup
create policy "Enable insert for authenticated users registering their own record" on employees
  for insert with check (auth.uid() = auth_user_id);

-- ATTENDANCE POLICIES
-- HR has full access to all attendance records
create policy "HR full access to attendance" on attendance
  for all using (
    exists (
      select 1 from employees e 
      where e.auth_user_id = auth.uid() and e.role = 'hr'
    )
  );

-- Employees can read their own attendance records
create policy "Employee reads own attendance" on attendance
  for select using (
    employee_id = (
      select id from employees 
      where auth_user_id = auth.uid()
    )
  );

-- LEAVE REQUESTS POLICIES
-- HR has full access to all leave requests
create policy "HR full access to leaves" on leave_requests
  for all using (
    exists (
      select 1 from employees e 
      where e.auth_user_id = auth.uid() and e.role = 'hr'
    )
  );

-- Employees can read their own leave requests
create policy "Employee reads own leaves" on leave_requests
  for select using (
    employee_id = (
      select id from employees 
      where auth_user_id = auth.uid()
    )
  );

-- Employees can insert their own leave requests
create policy "Employee inserts own leaves" on leave_requests
  for insert with check (
    employee_id = (
      select id from employees 
      where auth_user_id = auth.uid()
    )
  );

-- PAYROLL POLICIES
-- HR has full access to all payroll records
create policy "HR full access to payroll" on payroll
  for all using (
    exists (
      select 1 from employees e 
      where e.auth_user_id = auth.uid() and e.role = 'hr'
    )
  );

-- Employees can read their own payroll records
create policy "Employee reads own payroll" on payroll
  for select using (
    employee_id = (
      select id from employees 
      where auth_user_id = auth.uid()
    )
  );

-- ==========================================
-- Default Data Seeding
-- ==========================================

-- Seed default departments if they don't exist
insert into departments (dept_id, name)
values 
  ('DEPT-HR', 'Human Resources'),
  ('DEPT-ENG', 'Engineering'),
  ('DEPT-MKT', 'Marketing')
on conflict (dept_id) do nothing;

-- Note on creating the first HR user:
-- 1. Create a user via Supabase Auth Dashboard with email: hr-001@peopledesk.app
-- 2. Copy the generated User ID (UUID) from Supabase Auth.
-- 3. Run the following SQL statement in the Supabase SQL editor:
--
-- insert into employees (
--   employee_id, full_name, department_id, designation,
--   base_salary, date_of_joining, role, auth_user_id
-- ) values (
--   'HR-001',
--   'Admin HR',
--   (select id from departments where dept_id = 'DEPT-HR'),
--   'HR Manager',
--   60000,
--   current_date,
--   'hr',
--   '<PASTE_THE_COPIED_UUID_HERE>'
-- );
