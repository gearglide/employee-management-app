# PeopleDesk — Complete Project Documentation

> **Version**: 1.0.0
> **Stack**: React 18 + Vite · Plain CSS · React Router v6 · Supabase
> **Purpose**: This document is the single source of truth for the entire application — its idea, architecture, database design, authentication model, page-by-page workflows, and business rules. Every developer or AI agent working on this project must read this file before writing any code.

---

## Table of Contents

1. [Project Idea & Purpose](#1-project-idea--purpose)
2. [User Roles & Access Model](#2-user-roles--access-model)
3. [Tech Stack — Full Details](#3-tech-stack--full-details)
4. [Folder Structure](#4-folder-structure)
5. [Database Schema — Full Details](#5-database-schema--full-details)
6. [Authentication Architecture](#6-authentication-architecture)
7. [Routing & Navigation Architecture](#7-routing--navigation-architecture)
8. [Page-by-Page Workflows](#8-page-by-page-workflows)
   - 8.1 [Landing Page](#81-landing-page--public)
   - 8.2 [Sign-Up Page](#82-sign-up-page--public)
   - 8.3 [Sign-In Page](#83-sign-in-page--public)
   - 8.4 [HR — Overview](#84-hr--overview-dashboard)
   - 8.5 [HR — Employee Management](#85-hr--employee-management)
   - 8.6 [HR — Department Management](#86-hr--department-management)
   - 8.7 [HR — Attendance Management](#87-hr--attendance-management)
   - 8.8 [HR — Leave Management](#88-hr--leave-management)
   - 8.9 [HR — Payroll Management](#89-hr--payroll-management)
   - 8.10 [Employee — Overview](#810-employee--overview-dashboard)
   - 8.11 [Employee — My Profile](#811-employee--my-profile)
   - 8.12 [Employee — My Attendance](#812-employee--my-attendance)
   - 8.13 [Employee — My Salary](#813-employee--my-salary)
   - 8.14 [Employee — My Leaves](#814-employee--my-leaves)
9. [Business Rules & Constraints](#9-business-rules--constraints)
10. [Supabase Configuration Guide](#10-supabase-configuration-guide)
11. [Data Flow Diagrams](#11-data-flow-diagrams)
12. [Error Handling Strategy](#12-error-handling-strategy)
13. [Component Responsibilities](#13-component-responsibilities)

---

## 1. Project Idea & Purpose

### What is PeopleDesk?

**PeopleDesk** is a lightweight, web-based Employee Management System designed for small to mid-sized companies. It digitalises five core HR operations that are traditionally managed through spreadsheets, paper registers, or fragmented tools — bringing them into a single, clean interface accessible from any browser.

The five operational modules are:

| Module | What it does |
|---|---|
| **Employee Management** | Add, update, search, and delete employee records |
| **Department Management** | Create and manage company departments and their IDs |
| **Attendance Management** | Mark and track daily attendance for every employee |
| **Leave Management** | Submit, review, approve, and reject leave requests |
| **Payroll Management** | Generate monthly salary slips based on attendance data |

### Why build this?

Most small businesses cannot afford enterprise HR software (SAP, Workday, BambooHR). They operate with Google Sheets that break, paper attendance logs that get lost, and WhatsApp messages for leave approvals. PeopleDesk solves exactly this problem — a focused, no-frills system that handles just enough to run a small organisation efficiently, without overwhelming anyone.

### Who uses it?

There are exactly **two types of users**:

- **HR** — The administrator. Has full control over all five modules. Can add/remove employees, mark attendance, approve leaves, and generate payroll.
- **Employee** — The end user. Has a read-mostly experience. Can view their own attendance history, salary slips, and profile — and can apply for leave.

There is no super-admin, no manager tier, no guest access. The system is intentionally simple.

---

## 2. User Roles & Access Model

### Role Definitions

```
ROLE: hr
  - Created manually (first HR account may be seeded directly in Supabase)
  - Has access to all HR pages under /hr/*
  - Cannot access employee self-service pages under /employee/*
  - Can perform ALL create, read, update, delete operations on all five modules

ROLE: employee
  - Created via Sign-Up form OR added by HR via Employee Management
  - Has access only to self-service pages under /employee/*
  - Cannot access any HR page or see other employees' data
  - Can READ their own profile, attendance, salary
  - Can WRITE only one thing: submit a leave request
```

### Access Control Matrix

| Action | HR | Employee |
|---|---|---|
| View all employee records | ✅ | ❌ |
| Add / Edit / Delete employee | ✅ | ❌ |
| Manage departments | ✅ | ❌ |
| Mark attendance for all employees | ✅ | ❌ |
| View attendance history (all employees) | ✅ | ❌ |
| Approve / Reject leave requests | ✅ | ❌ |
| Generate payroll | ✅ | ❌ |
| View own profile | ✅ (via HR dashboard) | ✅ |
| View own attendance history | ❌ (no self-service for HR) | ✅ |
| View own salary slips | ❌ (no self-service for HR) | ✅ |
| Apply for leave | ❌ (HR manages leave directly) | ✅ |
| View own leave requests | ❌ | ✅ |

### How role is stored

- The `employees` table has a `role` column with values `'hr'` or `'employee'`.
- After sign-in, the `AuthContext` fetches the employee record from the `employees` table using the `auth_user_id` (Supabase Auth UID) and stores the `role` in React context.
- All protected routes read `role` from `useAuth()` — no role is ever trusted from the client alone.

---

## 3. Tech Stack — Full Details

### Frontend

| Technology | Version | Why |
|---|---|---|
| **React** | 18.3.x | Component-based UI, hooks-based state management |
| **Vite** | 5.4.x | Fast dev server, native ESM, instant HMR |
| **React Router v6** | 6.26.x | Declarative routing, nested routes, `<Outlet />` layout pattern |
| **Plain CSS** | — | Full design control, no abstraction overhead, one `.css` per component |
| **lucide-react** | 0.383.x | Lightweight, consistent outline icon set |

### Backend / Infrastructure

| Technology | Purpose |
|---|---|
| **Supabase Auth** | Email/password authentication (Employee ID used as email prefix) |
| **Supabase Database** | PostgreSQL — 5 tables for all app data |
| **Supabase Row Level Security (RLS)** | Database-level access control per role |
| **Supabase JS SDK** | `@supabase/supabase-js` v2 — all DB and auth calls |

### No other dependencies

- No Tailwind CSS, no CSS frameworks
- No Redux, no Zustand — React Context only
- No Axios — native `fetch` is used inside Supabase SDK
- No date library — native `Date` object + `Intl.DateTimeFormat` for all date formatting
- No chart library — stat cards only (no graphs required)

### Development Environment

```
Node.js   >= 18.x
npm       >= 9.x
Browser   Chrome / Firefox / Edge (latest)
```

---

## 4. Folder Structure

The folder structure is **fixed**. No new files or folders may be added outside this structure.

```
employee-management-app/
│
├── public/
│   └── favicon.svg                  ← SVG favicon (briefcase icon in primary blue)
│
├── design/
│   ├── DESIGN_SYSTEM.md             ← All CSS variables, tokens, color palette, typography
│   └── COMPONENT_GUIDE.md           ← Visual + behavioral spec for every shared component
│
├── src/
│   ├── supabase/
│   │   ├── client.js                ← Single Supabase client instance
│   │   ├── auth.js                  ← signUp, signIn, signOut, getSession
│   │   ├── employees.js             ← CRUD for employees table
│   │   ├── departments.js           ← CRUD for departments table
│   │   ├── attendance.js            ← Read/write for attendance table
│   │   ├── leaves.js                ← Read/write for leave_requests table
│   │   └── payroll.js               ← Read/generate for payroll table
│   │
│   ├── context/
│   │   └── AuthContext.jsx          ← Global auth state + useAuth() hook
│   │
│   ├── components/
│   │   ├── Sidebar.jsx / .css       ← Role-aware nav sidebar
│   │   ├── Header.jsx / .css        ← Top bar with title + user info
│   │   ├── Modal.jsx / .css         ← Reusable overlay modal
│   │   ├── StatusBadge.jsx / .css   ← Color-coded status pill
│   │   ├── DataTable.jsx / .css     ← Paginated data table
│   │   ├── Toast.jsx / .css         ← Auto-dismiss notifications
│   │   └── ConfirmDialog.jsx / .css ← Delete/action confirmation
│   │
│   ├── pages/
│   │   ├── Landing.jsx / .css       ← Public homepage
│   │   ├── SignIn.jsx / .css        ← Login with role toggle
│   │   ├── SignUp.jsx / .css        ← Registration form
│   │   │
│   │   ├── hr/
│   │   │   ├── HRLayout.jsx / .css
│   │   │   ├── HROverview.jsx / .css
│   │   │   ├── Employees.jsx / .css
│   │   │   ├── Departments.jsx / .css
│   │   │   ├── Attendance.jsx / .css
│   │   │   ├── Leaves.jsx / .css
│   │   │   └── Payroll.jsx / .css
│   │   │
│   │   └── employee/
│   │       ├── EmployeeLayout.jsx / .css
│   │       ├── EmpOverview.jsx / .css
│   │       ├── MyProfile.jsx / .css
│   │       ├── MyAttendance.jsx / .css
│   │       ├── MySalary.jsx / .css
│   │       └── MyLeaves.jsx / .css
│   │
│   ├── routes/
│   │   └── AppRoutes.jsx            ← All route definitions + ProtectedRoute component
│   │
│   ├── styles/
│   │   └── global.css               ← CSS variables, reset, base styles, utility classes
│   │
│   ├── App.jsx                      ← Root: wraps ToastProvider + BrowserRouter + AppRoutes
│   └── main.jsx                     ← Vite entry: ReactDOM.createRoot → <App />
│
├── .env.example                     ← Template for environment variables
├── index.html                       ← Vite HTML shell with Google Fonts link
├── vite.config.js                   ← Vite config with React plugin
└── package.json                     ← All dependencies and scripts
```

### Key architectural rules enforced by this structure

1. **Pages never import `supabase` directly.** All database calls go through `src/supabase/*.js` helper files. Pages import from those helpers only.
2. **Components never know about the current route.** Routing logic stays in `AppRoutes.jsx` and layout files only.
3. **`AuthContext` is the only place that holds user/session state.** No page or component manages auth state locally.
4. **Each `.jsx` file owns its styles via a co-located `.css` file.** No global class names bleed between components.
5. **The `design/` folder is reference-only.** It is never imported by code — it exists for AI agents and developers to read before writing UI code.

---

## 5. Database Schema — Full Details

### Overview

The database has **5 tables**. `departments` must be created first because `employees` references it. `employees` must exist before `attendance`, `leave_requests`, and `payroll` can be created.

**Creation order**: `departments` → `employees` → `attendance` → `leave_requests` → `payroll`

---

### Table: `departments`

Stores company departments. Managed entirely by HR.

```sql
create table departments (
  id         uuid primary key default gen_random_uuid(),
  dept_id    text unique not null,   -- Human-readable ID e.g. "DEPT-001"
  name       text not null,          -- e.g. "Engineering", "Finance"
  created_at timestamptz default now()
);
```

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK, auto-generated | Internal reference key |
| `dept_id` | text | UNIQUE, NOT NULL | Displayed in UI, set by HR |
| `name` | text | NOT NULL | Department display name |
| `created_at` | timestamptz | default now() | Auto-set on insert |

---

### Table: `employees`

The central table. Every user of the app (HR or Employee) has a record here.

```sql
create table employees (
  id              uuid primary key default gen_random_uuid(),
  employee_id     text unique not null,             -- e.g. "EMP-001"
  full_name       text not null,
  department_id   uuid references departments(id) on delete set null,
  designation     text,                             -- e.g. "Software Engineer"
  base_salary     numeric default 0,               -- Monthly salary in INR
  date_of_joining date,
  role            text check (role in ('employee', 'hr')) default 'employee',
  auth_user_id    uuid references auth.users(id) on delete cascade,
  created_at      timestamptz default now()
);
```

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK, auto-generated | Internal reference |
| `employee_id` | text | UNIQUE, NOT NULL | Used as login identifier |
| `full_name` | text | NOT NULL | Display name |
| `department_id` | uuid | FK → departments | Nullable if dept deleted |
| `designation` | text | — | Job title |
| `base_salary` | numeric | default 0 | Monthly gross salary |
| `date_of_joining` | date | — | Used for attendance/salary history range |
| `role` | text | CHECK constraint | `'employee'` or `'hr'` |
| `auth_user_id` | uuid | FK → auth.users | Links Supabase Auth UID to this record |
| `created_at` | timestamptz | default now() | Auto-set |

**Important**: `employee_id` (e.g. "EMP-001") is used as the login credential, not an email address. During sign-up, the system internally converts it to a synthetic email (`EMP-001@peopledesk.app`) for Supabase Auth, which requires email format.

---

### Table: `attendance`

One row per employee per day. HR writes to this table; employees read from it.

```sql
create table attendance (
  id          uuid primary key default gen_random_uuid(),
  employee_id uuid references employees(id) on delete cascade,
  date        date not null,
  status      text check (status in ('Present', 'Absent', 'On Leave', 'Half Day')),
  unique(employee_id, date)   -- Only one record per employee per day
);
```

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK | — |
| `employee_id` | uuid | FK → employees | Which employee |
| `date` | date | NOT NULL | Which day |
| `status` | text | CHECK constraint | One of four statuses |
| _(unique)_ | — | (employee_id, date) | Prevents duplicate entries |

**Business rule**: If HR saves attendance for a date that already has records, it performs an **upsert** — updating existing records, inserting new ones. This allows corrections.

---

### Table: `leave_requests`

Employee-submitted leave requests. HR reads and actions them.

```sql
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
```

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK | — |
| `employee_id` | uuid | FK → employees | Who applied |
| `leave_type` | text | CHECK | Casual / Sick / Earned |
| `from_date` | date | NOT NULL | Start of leave |
| `to_date` | date | NOT NULL | End of leave |
| `reason` | text | — | Free text, max 300 chars enforced on frontend |
| `status` | text | CHECK, default 'Pending' | Pending → Approved or Rejected |
| `applied_at` | timestamptz | default now() | Auto-set |

**Business rule**: Once a leave request is submitted, it cannot be edited or deleted by the employee. Only HR can change the `status` field.

---

### Table: `payroll`

One row per employee per month. Generated by HR; read-only for employees.

```sql
create table payroll (
  id          uuid primary key default gen_random_uuid(),
  employee_id uuid references employees(id) on delete cascade,
  month       int not null,            -- 1–12
  year        int not null,
  base_salary numeric,                 -- Snapshot of salary at time of generation
  days_present int,                    -- Count from attendance table
  days_absent  int,                    -- Count from attendance table
  deductions   numeric,                -- (base_salary / 26) × days_absent
  net_salary   numeric,                -- base_salary − deductions
  generated_at timestamptz default now(),
  unique(employee_id, month, year)     -- One payroll record per employee per month
);
```

| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | uuid | PK | — |
| `employee_id` | uuid | FK → employees | — |
| `month` | int | NOT NULL | 1 = January, 12 = December |
| `year` | int | NOT NULL | e.g. 2025 |
| `base_salary` | numeric | — | Snapshot — not affected if salary later changes |
| `days_present` | int | — | Calculated from attendance at generation time |
| `days_absent` | int | — | Calculated from attendance at generation time |
| `deductions` | numeric | — | Formula: `(base_salary / 26) × days_absent` |
| `net_salary` | numeric | — | Formula: `base_salary − deductions` |
| `generated_at` | timestamptz | default now() | When HR generated this payroll |

**Business rule**: Payroll for a month can only be generated **once**. The unique constraint on `(employee_id, month, year)` prevents duplicate generation. Existing payroll records are read-only — HR cannot regenerate a month that was already processed.

---

### Row Level Security (RLS) Policies

Enable RLS on all tables in Supabase. Apply these policies:

```sql
-- EMPLOYEES TABLE
-- HR can read all employees
create policy "HR reads all employees" on employees
  for select using (
    exists (select 1 from employees e where e.auth_user_id = auth.uid() and e.role = 'hr')
  );

-- Employee can only read their own record
create policy "Employee reads own record" on employees
  for select using (auth_user_id = auth.uid());

-- HR can insert/update/delete employees
create policy "HR full access to employees" on employees
  for all using (
    exists (select 1 from employees e where e.auth_user_id = auth.uid() and e.role = 'hr')
  );

-- ATTENDANCE TABLE
-- HR can do everything
create policy "HR full access to attendance" on attendance
  for all using (
    exists (select 1 from employees e where e.auth_user_id = auth.uid() and e.role = 'hr')
  );

-- Employee reads own attendance
create policy "Employee reads own attendance" on attendance
  for select using (
    employee_id = (select id from employees where auth_user_id = auth.uid())
  );

-- LEAVE_REQUESTS TABLE
-- HR can do everything
create policy "HR full access to leaves" on leave_requests
  for all using (
    exists (select 1 from employees e where e.auth_user_id = auth.uid() and e.role = 'hr')
  );

-- Employee can insert own leave request and read own requests
create policy "Employee manages own leaves" on leave_requests
  for all using (
    employee_id = (select id from employees where auth_user_id = auth.uid())
  );

-- PAYROLL TABLE
-- HR can do everything
create policy "HR full access to payroll" on payroll
  for all using (
    exists (select 1 from employees e where e.auth_user_id = auth.uid() and e.role = 'hr')
  );

-- Employee reads own payroll
create policy "Employee reads own payroll" on payroll
  for select using (
    employee_id = (select id from employees where auth_user_id = auth.uid())
  );

-- DEPARTMENTS TABLE
-- HR can do everything; all authenticated users can read
create policy "All authenticated users read departments" on departments
  for select using (auth.role() = 'authenticated');

create policy "HR manages departments" on departments
  for all using (
    exists (select 1 from employees e where e.auth_user_id = auth.uid() and e.role = 'hr')
  );
```

---

## 6. Authentication Architecture

### How Sign-Up Works

```
User fills Sign-Up form:
  → Employee ID (e.g. "EMP-042")
  → Full Name
  → Department (selected from dropdown)
  → Password
  → Confirm Password

Frontend validates:
  → All fields filled
  → Passwords match
  → Password ≥ 8 characters

auth.js: signUp() called:
  Step 1: supabase.auth.signUp({
    email: `${employeeId.toLowerCase()}@peopledesk.app`,
    password: password
  })
  → Returns { user: { id: auth_uid } }

  Step 2: supabase.from('employees').insert({
    employee_id: employeeId,
    full_name: fullName,
    department_id: selectedDeptId,
    role: 'employee',          ← always 'employee' via sign-up form
    auth_user_id: auth_uid,
    date_of_joining: today's date
  })

On success → redirect to /signin
On failure → show error toast
```

**Note**: HR accounts are **not created through the Sign-Up form**. The first HR account must be seeded directly in Supabase (insert into `employees` with `role = 'hr'` and create a corresponding auth user). Subsequent HR accounts can be added by HR via the Employee Management module with `role = 'hr'`.

### How Sign-In Works

```
User fills Sign-In form:
  → Employee ID (e.g. "EMP-001")
  → Password
  → Role selected: [Employee] or [HR]

auth.js: signIn() called:
  Step 1: supabase.auth.signInWithPassword({
    email: `${employeeId.toLowerCase()}@peopledesk.app`,
    password: password
  })

  Step 2: supabase.from('employees')
    .select('role')
    .eq('auth_user_id', auth_uid)
    .single()

  Step 3: Compare fetched role with selected role
    → Match: proceed
    → Mismatch: call signOut() and return error "Role does not match"

On success:
  → role === 'hr'       → navigate('/hr')
  → role === 'employee' → navigate('/employee')

On failure → show inline error below the form
```

### AuthContext State

```js
// What AuthContext provides via useAuth()
{
  user: {
    id: "uuid",              // Supabase Auth UID
    employeeDbId: "uuid",    // employees table primary key
    employeeId: "EMP-001",   // Human-readable ID
    fullName: "Jane Smith",
    role: "hr" | "employee",
    departmentId: "uuid",
    designation: "string",
    dateOfJoining: "2023-01-15",
    baseSalary: 50000
  },
  loading: true | false,
  signOut: async () => {}
}
```

### Session Persistence

- Supabase Auth persists the session in `localStorage` automatically.
- On app mount, `AuthContext` calls `supabase.auth.getSession()` to restore the session.
- `supabase.auth.onAuthStateChange` listener keeps the context in sync.
- If session is expired or invalid, `user` is `null` and `ProtectedRoute` redirects to `/signin`.

---

## 7. Routing & Navigation Architecture

### Route Map

```
/                    → Landing.jsx          (public)
/signin              → SignIn.jsx           (public, redirects to dashboard if logged in)
/signup              → SignUp.jsx           (public, redirects to dashboard if logged in)

/hr                  → HRLayout.jsx         (protected: role = 'hr')
/hr/                 → HROverview.jsx       (index route)
/hr/employees        → Employees.jsx
/hr/departments      → Departments.jsx
/hr/attendance       → Attendance.jsx
/hr/leaves           → Leaves.jsx
/hr/payroll          → Payroll.jsx

/employee            → EmployeeLayout.jsx   (protected: role = 'employee')
/employee/           → EmpOverview.jsx      (index route)
/employee/profile    → MyProfile.jsx
/employee/attendance → MyAttendance.jsx
/employee/salary     → MySalary.jsx
/employee/leaves     → MyLeaves.jsx
```

### ProtectedRoute Logic

```jsx
// In AppRoutes.jsx
function ProtectedRoute({ allowedRole }) {
  const { user, loading } = useAuth()

  if (loading) return <FullPageSpinner />

  if (!user) return <Navigate to="/signin" replace />

  if (user.role !== allowedRole) {
    // Redirect to correct dashboard rather than showing 403
    return <Navigate to={user.role === 'hr' ? '/hr' : '/employee'} replace />
  }

  return <Outlet />
}
```

### Layout Pattern

Both `HRLayout` and `EmployeeLayout` use the same pattern:

```
┌─────────────────────────────────────────┐
│  Sidebar (240px fixed)  │  Main Area    │
│                         │  ┌─────────┐ │
│  [Logo]                 │  │ Header  │ │
│                         │  └─────────┘ │
│  [Nav Links]            │  ┌─────────┐ │
│                         │  │ <Outlet>│ │
│  [User + Logout]        │  │  Page   │ │
│                         │  └─────────┘ │
└─────────────────────────────────────────┘
```

The `<Outlet />` renders the currently active child page. The Sidebar and Header always stay mounted.

---

## 8. Page-by-Page Workflows

---

### 8.1 Landing Page (Public)

**File**: `src/pages/Landing.jsx`
**Accessible by**: Everyone (no login required)
**Purpose**: First impression. Communicates the product's value and directs visitors to sign in or register.

#### Sections

**Hero Section**
- Displays the app name "PeopleDesk" and the tagline: *"Streamline your workforce. One platform."*
- Two call-to-action buttons:
  - `Sign In` → navigates to `/signin`
  - `Get Started` → navigates to `/signup`
- Background: very low-opacity radial gradient blob using `--color-primary-light`

**Features Section**
- Four cards arranged in a 2×2 responsive grid
- Each card contains: a Lucide icon, a feature name, and a one-line description

| Icon | Feature | Description |
|---|---|---|
| `Users` | Employee Records | Centralise all employee data in one place |
| `CalendarCheck` | Attendance Tracking | Mark and monitor daily attendance effortlessly |
| `FileText` | Leave Workflows | Apply, review, and approve leaves with ease |
| `Banknote` | Payroll Reports | Generate accurate monthly salary records |

**How It Works Section**
- Three numbered steps in a horizontal row:
  1. Register your account
  2. Sign in with your role
  3. Manage your workforce

**Footer**
- Left side: App name + tagline
- Right side: Links to Sign In, Sign Up
- Bottom: Copyright line `© 2025 PeopleDesk. All rights reserved.`

#### What users can do here
- Read about the product
- Click `Sign In` → goes to `/signin`
- Click `Get Started` → goes to `/signup`
- No data is fetched on this page. It is entirely static.

---

### 8.2 Sign-Up Page (Public)

**File**: `src/pages/SignUp.jsx`
**Accessible by**: Anyone without an account
**Purpose**: Register a new employee account.

#### Form Fields
- **Employee ID** — text input. Required. Must be unique in the system.
- **Full Name** — text input. Required.
- **Department** — dropdown. Required. Options fetched live from the `departments` table via `getAllDepartments()`. If no departments exist yet, shows "No departments available — contact HR."
- **Password** — password input with show/hide toggle. Required. Minimum 8 characters.
- **Confirm Password** — password input with show/hide toggle. Required. Must match Password.

#### Validation (client-side, before API call)
- All fields must be non-empty
- Password must be at least 8 characters
- Password and Confirm Password must match exactly
- Error messages appear inline below the relevant field, not as popups

#### Workflow
```
1. User fills all fields and clicks "Create Account"
2. Client validates fields → shows field-level errors if invalid
3. If valid: calls signUp(employeeId, fullName, deptId, password)
4. signUp() creates Supabase Auth user + inserts into employees table
5. Success → shows green success toast: "Account created! Redirecting to sign in..."
6. After 1.5 seconds → navigates to /signin
7. Failure (e.g. duplicate Employee ID) → shows red error toast with the error message
```

#### Notes
- This page always assigns `role = 'employee'`. There is no role selector here.
- HR accounts cannot be created from this form.
- If the user is already logged in and navigates to `/signup`, they are redirected to their dashboard.

---

### 8.3 Sign-In Page (Public)

**File**: `src/pages/SignIn.jsx`
**Accessible by**: Anyone with an existing account
**Purpose**: Authenticate and route to the correct dashboard based on role.

#### Form Fields
- **Role Toggle** — pill-style segmented control at the top of the form. Two options: `Employee` | `HR`. Default: `Employee`. The selected option is highlighted with `--color-primary` background and white text.
- **Employee ID** — text input. Required.
- **Password** — password input with show/hide toggle. Required.

#### Workflow
```
1. User selects their role (Employee or HR)
2. User enters Employee ID and Password
3. Clicks "Sign In"
4. Calls signIn(employeeId, password, selectedRole)
5. signIn() authenticates with Supabase Auth
6. Fetches the role stored in the employees table
7. Compares fetched role with selected role:
   → Match: success
   → Mismatch: signs out the user and returns error "Incorrect role selected"
8. On success:
   → role = 'hr'       → navigate('/hr')
   → role = 'employee' → navigate('/employee')
9. On failure: inline error message appears below the Sign In button
   (not a toast — the error stays visible until the user edits the form)
```

#### Notes
- If the user is already logged in, they are redirected to their dashboard automatically.
- The "Incorrect role selected" error prevents an employee from accessing the HR dashboard even if they know the password.

---

### 8.4 HR — Overview Dashboard

**File**: `src/pages/hr/HROverview.jsx`
**Accessible by**: HR only
**Purpose**: Snapshot of the entire organisation's current state.

#### What HR sees

**Stat Cards Row** (4 cards, fetched on page load)
| Card | Data source | Query |
|---|---|---|
| Total Employees | `employees` table | Count of all rows |
| Total Departments | `departments` table | Count of all rows |
| Pending Leaves | `leave_requests` table | Count where `status = 'Pending'` |
| Present Today | `attendance` table | Count where `date = today` AND `status = 'Present'` |

**Quick Actions Row**
- `+ Add Employee` button → navigates to `/hr/employees` and opens the Add Employee modal
- `Mark Attendance` button → navigates to `/hr/attendance`
- `Generate Payroll` button → navigates to `/hr/payroll`

**Recent Employees Table**
- Shows the last 5 employees added (ordered by `created_at DESC`)
- Columns: Employee ID, Full Name, Department, Date of Joining
- Clicking a row does nothing (it is informational only)

#### What HR can do here
- See a live summary of the organisation
- Navigate quickly to key actions
- View the most recently added employees

#### What HR cannot do here
- Edit any data directly from this page
- View individual employee details (must go to Employees page)

---

### 8.5 HR — Employee Management

**File**: `src/pages/hr/Employees.jsx`
**Accessible by**: HR only
**Purpose**: Full CRUD management of employee records.

#### Page Layout
- Top bar: page title "Employees" + `+ Add Employee` button (right-aligned)
- Search bar below the top bar: real-time filter by name or Employee ID
- DataTable with pagination (10 rows per page)

#### Table Columns
| Column | Source |
|---|---|
| Employee ID | `employees.employee_id` |
| Full Name | `employees.full_name` |
| Department | `departments.name` (joined) |
| Designation | `employees.designation` |
| Date of Joining | `employees.date_of_joining` (formatted as DD MMM YYYY) |
| Actions | Edit icon + Delete icon |

#### ADD EMPLOYEE Workflow
```
1. HR clicks "+ Add Employee"
2. Modal opens with blank form
3. Form fields:
   - Employee ID (text, required, must be unique)
   - Full Name (text, required)
   - Department (dropdown from departments table, required)
   - Designation (text, required)
   - Date of Joining (date picker, required)
   - Base Salary (number input, required, in ₹/month)
   - Password (password, required, min 8 chars — this is their login password)
4. HR fills form and clicks "Add Employee"
5. Calls addEmployee(data) which:
   - Creates Supabase Auth user with synthetic email + provided password
   - Inserts record into employees table with role = 'employee'
6. On success: modal closes, table refreshes, success toast shown
7. On failure: error toast shown, modal stays open
```

#### EDIT EMPLOYEE Workflow
```
1. HR clicks the pencil icon on any row
2. Same modal opens but pre-filled with that employee's current data
3. Password field is optional (blank = keep existing password)
4. HR edits fields and clicks "Save Changes"
5. Calls updateEmployee(id, data) which:
   - Updates the employees table record
   - If password field was filled: updates auth password too
6. On success: modal closes, table row updates, success toast shown
```

#### DELETE EMPLOYEE Workflow
```
1. HR clicks the trash icon on any row
2. ConfirmDialog opens:
   "Are you sure you want to delete [Full Name]?
    This will permanently remove their account and all associated data."
   Buttons: [Cancel] [Delete]
3. HR clicks "Delete"
4. Calls deleteEmployee(id) which:
   - Deletes from employees table (cascades to attendance, leaves, payroll)
   - Deletes Supabase Auth user
5. On success: row disappears from table, success toast shown
6. On cancel: dialog closes, nothing changes
```

#### SEARCH Workflow
- As HR types in the search bar, the displayed rows are filtered client-side
- Filter matches against `employee_id` (case-insensitive) OR `full_name` (case-insensitive)
- No API call on every keystroke — filter applies to already-loaded data
- If no matches: DataTable shows empty state "No employees match your search."

---

### 8.6 HR — Department Management

**File**: `src/pages/hr/Departments.jsx`
**Accessible by**: HR only
**Purpose**: Manage company departments. Simple CRUD on a small dataset.

#### Page Layout
- Top bar: "Departments" + `+ Add Department` button
- Card grid (2 columns) of all existing departments
- Each card shows: Department ID, Department Name, Edit icon, Delete icon

#### ADD DEPARTMENT Workflow
```
1. HR clicks "+ Add Department"
2. Modal opens with:
   - Department ID (text, required) — HR types a short code e.g. "DEPT-006"
   - Department Name (text, required) — e.g. "Product Design"
3. HR fills and clicks "Add Department"
4. Calls addDepartment({ dept_id, name })
5. On success: modal closes, new card appears in grid, success toast
6. On failure (e.g. duplicate dept_id): error toast
```

#### EDIT DEPARTMENT Workflow
```
1. HR clicks edit icon on a department card
2. Modal opens pre-filled with dept_id and name
3. Department ID is editable (HR may want to fix a typo)
4. HR edits and clicks "Save"
5. Calls updateDepartment(id, { dept_id, name })
6. On success: card updates instantly
```

#### DELETE DEPARTMENT Workflow
```
1. HR clicks delete icon on a card
2. ConfirmDialog: "Delete [Dept Name]? Employees in this department will be unassigned."
3. HR confirms → calls deleteDepartment(id)
4. employees.department_id set to null for affected employees (ON DELETE SET NULL)
5. Card disappears from grid, success toast shown
```

---

### 8.7 HR — Attendance Management

**File**: `src/pages/hr/Attendance.jsx`
**Accessible by**: HR only
**Purpose**: Mark daily attendance for all employees, and review historical attendance records.

#### Page Layout
- Two tabs: **Mark Attendance** | **History**

#### TAB 1 — Mark Attendance

```
Top of tab:
  - Date picker (defaults to today's date)
  - "Save Attendance" button (top right)

Table below:
  Columns: Employee ID | Full Name | Department | Status (dropdown)

Status dropdown options per row:
  - Present
  - Absent
  - On Leave
  - Half Day

Default status for each employee:
  - If attendance for the selected date already exists → pre-fill with existing status
  - If no record exists yet → default to "Present"
```

#### Mark Attendance Workflow
```
1. HR opens the Attendance page (lands on "Mark Attendance" tab)
2. Date picker defaults to today
3. All employees are loaded into the table
4. If attendance was already saved for this date, statuses are pre-filled
5. HR selects/changes status for each employee using the dropdown
6. HR clicks "Save Attendance"
7. Calls saveAttendance(date, recordsArray) which:
   - For each employee: upserts into attendance table
     (insert if no record for that date, update if one exists)
8. On success: success toast "Attendance saved for [Date]"
9. HR can change the date and repeat for any past or future date
```

**Note**: HR can mark attendance for past dates (to correct mistakes). There is no lock on past dates.

#### TAB 2 — History

```
Filters at top:
  - Date Range: From date picker + To date picker
  - Employee Name: text search input
  - "Apply Filters" button

Table below (DataTable with pagination):
  Columns: Date | Employee ID | Full Name | Department | Status badge
  Sorted: date descending by default
```

#### History Workflow
```
1. HR clicks "History" tab
2. Default view: last 30 days, all employees
3. HR can narrow down by:
   - Selecting a date range
   - Typing an employee name
4. Clicks "Apply Filters" → calls getAttendanceHistory(filters)
5. Table updates with filtered results
6. Pagination handles large result sets
```

---

### 8.8 HR — Leave Management

**File**: `src/pages/hr/Leaves.jsx`
**Accessible by**: HR only
**Purpose**: Review all employee leave requests and approve or reject them.

#### Page Layout
- Filter pills at top: `All` | `Pending` | `Approved` | `Rejected`
- DataTable below with all leave requests matching the selected filter

#### Table Columns
| Column | Source |
|---|---|
| Employee Name | `employees.full_name` (joined) |
| Department | `departments.name` (joined) |
| Leave Type | `leave_requests.leave_type` |
| From | `leave_requests.from_date` (formatted) |
| To | `leave_requests.to_date` (formatted) |
| Reason | `leave_requests.reason` (truncated to 60 chars with tooltip) |
| Status | StatusBadge |
| Actions | Approve ✓ / Reject ✗ icons |

#### Filter Workflow
```
1. Default filter on page load: "Pending" (the most actionable view)
2. HR clicks a filter pill to switch between All / Pending / Approved / Rejected
3. Filter is applied client-side on the already-fetched full list
   (no new API call per filter change — all leave requests fetched once on mount)
```

#### Approve Leave Workflow
```
1. HR sees a pending leave request row
2. HR clicks the green checkmark icon in the Actions column
3. Calls updateLeaveStatus(leaveId, 'Approved')
4. Row's status badge updates instantly to "Approved" (green)
5. Action icons disappear from that row (no further action possible)
6. Success toast: "Leave approved"
```

#### Reject Leave Workflow
```
1. HR clicks the red X icon on a pending leave request
2. Calls updateLeaveStatus(leaveId, 'Rejected')
3. Row's status badge updates to "Rejected" (red)
4. Action icons disappear
5. Success toast: "Leave rejected"
```

**Important**: Approve and Reject icons are ONLY shown on rows where `status === 'Pending'`. Once a decision is made, it cannot be reversed through the UI.

---

### 8.9 HR — Payroll Management

**File**: `src/pages/hr/Payroll.jsx`
**Accessible by**: HR only
**Purpose**: Generate monthly payroll for all employees based on their attendance data.

#### Page Layout
- Top bar: Month selector (dropdown 1–12) + Year selector (input or dropdown) + `Generate Payroll` button + `Export CSV` button (placeholder)
- DataTable below: shows payroll for the selected month/year if it exists

#### Table Columns
| Column | Calculation |
|---|---|
| Employee ID | `employees.employee_id` |
| Full Name | `employees.full_name` |
| Department | `departments.name` |
| Designation | `employees.designation` |
| Base Salary | `payroll.base_salary` |
| Days Present | `payroll.days_present` |
| Days Absent | `payroll.days_absent` |
| Deductions | `payroll.deductions` |
| Net Salary | `payroll.net_salary` |

#### Generate Payroll Workflow
```
1. HR selects a month and year from the selectors
2. HR clicks "Generate Payroll"
3. System checks: has payroll already been generated for this month/year?
   → YES: shows error toast "Payroll for [Month Year] already exists."
          Table displays the existing payroll data.
   → NO: proceeds with generation

4. Generation process (in generatePayroll() function):
   a. Fetch all employees
   b. For each employee:
      - Count attendance records for the month where status = 'Present' or 'Half Day'
        (Half Day counts as 0.5)
      - days_present = count of Present + (count of Half Day × 0.5)
      - days_absent = working days in month - days_present
        (working days = all calendar days in month excluding Sundays)
      - deductions = round((base_salary / 26) × days_absent, 2)
      - net_salary = round(base_salary - deductions, 2)
   c. Bulk insert all records into payroll table

5. On success: table populates with generated data, success toast
6. On failure: error toast with the error message
```

#### Export CSV (Placeholder)
```
HR clicks "Export CSV"
→ Toast shown: "Export feature coming soon"
→ No action taken
(This is a planned feature, not yet implemented)
```

---

### 8.10 Employee — Overview Dashboard

**File**: `src/pages/employee/EmpOverview.jsx`
**Accessible by**: Employee only
**Purpose**: Personal snapshot of the logged-in employee's current status.

#### What the employee sees

**Welcome Message**
- Time-aware greeting:
  - 5:00–11:59 → "Good morning, [First Name]"
  - 12:00–16:59 → "Good afternoon, [First Name]"
  - 17:00–20:59 → "Good evening, [First Name]"
  - 21:00–4:59 → "Good night, [First Name]"

**Stat Cards** (all scoped to logged-in employee only)
| Card | Data source |
|---|---|
| Days Present (This Month) | `attendance` table, current month, status = 'Present' |
| Days Absent (This Month) | `attendance` table, current month, status = 'Absent' |
| Pending Leave Requests | `leave_requests` table, status = 'Pending' |
| Net Salary (This Month) | `payroll` table, current month/year — shows "Not generated yet" if absent |

#### What employees can do here
- View their personal stats
- Use sidebar to navigate to detailed pages
- Cannot edit anything on this page

---

### 8.11 Employee — My Profile

**File**: `src/pages/employee/MyProfile.jsx`
**Accessible by**: Employee only
**Purpose**: View personal account details. Fully read-only.

#### What the employee sees

- **Avatar**: Large circle (80px diameter, `--color-primary` background) showing initials (first letter of first name + first letter of last name, e.g. "JS" for "Jane Smith"), white text
- **Detail Grid** (two columns: label on left, value on right):
  - Employee ID
  - Full Name
  - Department
  - Designation
  - Date of Joining (formatted as DD MMMM YYYY, e.g. "15 January 2023")
- No edit button, no form, no action buttons

#### What employees can do here
- Only view their details
- Cannot change their name, designation, department, or any field

---

### 8.12 Employee — My Attendance

**File**: `src/pages/employee/MyAttendance.jsx`
**Accessible by**: Employee only
**Purpose**: Complete personal attendance record from date of joining to today.

#### Top — Summary Stat Cards (3 cards)
| Card | Query |
|---|---|
| Total Present | All-time count where `status = 'Present'` for this employee |
| Total Absent | All-time count where `status = 'Absent'` for this employee |
| Total On Leave | All-time count where `status = 'On Leave'` for this employee |

#### Middle — Attendance History Table
- Fetches ALL attendance records for the logged-in employee from `date_of_joining` to today
- Sorted: newest date first
- Paginated: 15 rows per page
- Columns:
  | Column | Details |
  |---|---|
  | Date | Formatted as DD MMM YYYY |
  | Day | Day of week (Mon, Tue, Wed...) |
  | Status | StatusBadge (color-coded) |

#### Bottom — Calendar View
- Monthly calendar grid (7 columns for days of week, rows for weeks)
- Month navigation: `← Previous` | `Month Year` | `Next →`
- Month navigation boundaries:
  - Cannot go before the month of `date_of_joining`
  - Cannot go after the current month
- Each date cell is color-coded:
  - Present → green background
  - Absent → red background
  - On Leave → yellow/amber background
  - Half Day → blue background
  - No record → white/neutral (could be a weekend or future date)
- Clicking a date cell shows a small label or tooltip below the calendar: "15 Jan 2025 — Present"
- Dates in the future are shown as neutral (grayed out) and not clickable

---

### 8.13 Employee — My Salary

**File**: `src/pages/employee/MySalary.jsx`
**Accessible by**: Employee only
**Purpose**: View personal salary history from month of joining to current month.

#### Top — Summary Stat Cards (2 cards)
| Card | Calculation |
|---|---|
| Total Earned | Sum of all `net_salary` values across all payroll records for this employee |
| Average Monthly Salary | Total Earned ÷ number of months with generated payroll |

#### Salary History Table
- Fetches all payroll records for the logged-in employee ordered by year DESC, month DESC
- Only shows months where HR has generated payroll (gaps are normal — no empty rows for ungenerated months)
- Columns:
  | Column | Details |
  |---|---|
  | Month | Full month name (e.g. "January") |
  | Year | e.g. "2025" |
  | Base Salary | Formatted as ₹XX,XXX.XX |
  | Days Present | Number |
  | Deductions | Formatted as ₹XX,XXX.XX |
  | Net Salary | Formatted as ₹XX,XXX.XX (bold) |
- Table is entirely read-only
- If no payroll records exist: empty state "No salary records available yet."

---

### 8.14 Employee — My Leaves

**File**: `src/pages/employee/MyLeaves.jsx`
**Accessible by**: Employee only
**Purpose**: Apply for leave and track status of all submitted leave requests.

#### Page Layout
- Top bar: "My Leaves" title + `Apply for Leave` button (right-aligned)
- DataTable of all the employee's leave requests below

#### Leave History Table Columns
| Column | Details |
|---|---|
| Leave Type | Casual / Sick / Earned |
| From | Formatted date |
| To | Formatted date |
| Reason | Truncated to 80 chars |
| Status | StatusBadge (Pending=orange, Approved=green, Rejected=red) |
| Date Applied | Formatted date |

#### APPLY FOR LEAVE Workflow
```
1. Employee clicks "Apply for Leave"
2. Modal opens with form:
   - Leave Type: dropdown with options [Casual, Sick, Earned]
   - From Date: date picker (cannot select a past date)
   - To Date: date picker (must be ≥ From Date)
   - Reason: textarea, max 300 characters
     (live character counter shown below: "243 / 300")

3. Employee fills form and clicks "Submit"

4. Client validates:
   - All fields filled
   - To Date is not before From Date
   - Reason is not empty

5. Calls applyLeave({ employee_id, leave_type, from_date, to_date, reason })
   → Inserts into leave_requests with status = 'Pending'

6. On success:
   - Modal closes
   - New row appears at top of table with "Pending" badge
   - Success toast: "Leave request submitted"

7. On failure: error toast, modal stays open
```

#### What employees cannot do
- Edit a submitted leave request
- Cancel or delete a submitted leave request
- See other employees' leave requests
- Approve or reject any leave

---

## 9. Business Rules & Constraints

This section lists every rule that must be enforced — either by the database, the backend functions, or the frontend validation.

### Authentication Rules
- Employee IDs are case-insensitive for login (stored and compared in lowercase)
- Passwords must be at least 8 characters (enforced on both sign-up and add-employee forms)
- Role mismatch on login = immediate sign-out + error message
- Session is stored in localStorage by Supabase SDK; expires per Supabase project settings

### Employee Rules
- Employee ID must be unique across the entire system
- Deleting an employee cascades to: attendance records, leave requests, payroll records
- An employee's role (`'employee'` or `'hr'`) can only be set by HR via the Employee Management page
- `date_of_joining` is used as the start boundary for attendance history and salary history

### Department Rules
- Department ID (`dept_id`) must be unique
- Deleting a department sets `department_id` to null on all affected employees (does not delete employees)
- At least one department should exist before any employee can be registered via Sign-Up (dropdown would be empty otherwise)

### Attendance Rules
- Only one attendance record per employee per day (enforced by unique constraint)
- Saving attendance for a date that already has records performs an upsert (update existing, insert new)
- There is no restriction on marking attendance for past or future dates
- Half Day counts as 0.5 days present in payroll calculation

### Leave Rules
- A submitted leave request cannot be edited or deleted by the employee
- HR can only approve or reject — not edit the details of a leave request
- Once approved or rejected, the status cannot be changed again (no undo in UI)
- There is no automatic deduction from a leave balance counter (no leave balance feature in v1)

### Payroll Rules
- Payroll can only be generated once per employee per month (unique constraint on `employee_id + month + year`)
- Once generated, payroll records are read-only — cannot be regenerated or modified
- Deduction formula: `round((base_salary / 26) × days_absent, 2)`
  - 26 is used as the standard number of working days per month
  - Half Day = 0.5 days absent (contributes 0.5 to days_absent count)
- Net salary formula: `round(base_salary − deductions, 2)`
- `base_salary` is snapshotted at generation time — future salary changes do not affect past payroll

### Data Visibility Rules
- Employees can ONLY see their own data — their own profile, their own attendance, their own salary, their own leaves
- HR can see ALL data across all employees
- These rules are enforced at two levels: React (ProtectedRoute + useAuth()) and Supabase (Row Level Security policies)

---

## 10. Supabase Configuration Guide

### Step-by-Step Setup

**Step 1: Create a Supabase project**
- Go to [supabase.com](https://supabase.com) → New Project
- Choose a region close to your users
- Save your database password

**Step 2: Run the SQL schema**
Open the SQL Editor in Supabase and run the tables in this order:

```sql
-- 1. Departments first (no dependencies)
create table departments (
  id         uuid primary key default gen_random_uuid(),
  dept_id    text unique not null,
  name       text not null,
  created_at timestamptz default now()
);

-- 2. Employees (depends on departments and auth.users)
create table employees (
  id              uuid primary key default gen_random_uuid(),
  employee_id     text unique not null,
  full_name       text not null,
  department_id   uuid references departments(id) on delete set null,
  designation     text,
  base_salary     numeric default 0,
  date_of_joining date,
  role            text check (role in ('employee', 'hr')) default 'employee',
  auth_user_id    uuid references auth.users(id) on delete cascade,
  created_at      timestamptz default now()
);

-- 3. Attendance (depends on employees)
create table attendance (
  id          uuid primary key default gen_random_uuid(),
  employee_id uuid references employees(id) on delete cascade,
  date        date not null,
  status      text check (status in ('Present', 'Absent', 'On Leave', 'Half Day')),
  unique(employee_id, date)
);

-- 4. Leave Requests (depends on employees)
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

-- 5. Payroll (depends on employees)
create table payroll (
  id           uuid primary key default gen_random_uuid(),
  employee_id  uuid references employees(id) on delete cascade,
  month        int not null,
  year         int not null,
  base_salary  numeric,
  days_present int,
  days_absent  int,
  deductions   numeric,
  net_salary   numeric,
  generated_at timestamptz default now(),
  unique(employee_id, month, year)
);
```

**Step 3: Enable Row Level Security**
```sql
alter table employees enable row level security;
alter table departments enable row level security;
alter table attendance enable row level security;
alter table leave_requests enable row level security;
alter table payroll enable row level security;
```
Then run all the RLS policy SQL from Section 5.

**Step 4: Create the first HR account**
Since Sign-Up only creates employee-role accounts, the first HR must be seeded manually:

```sql
-- In Supabase Auth: create a user with email hr001@peopledesk.app and a password
-- Then run:
insert into departments (dept_id, name) values ('DEPT-HR', 'Human Resources');

insert into employees (
  employee_id, full_name, department_id, designation,
  base_salary, date_of_joining, role, auth_user_id
) values (
  'HR-001',
  'Admin HR',
  (select id from departments where dept_id = 'DEPT-HR'),
  'HR Manager',
  60000,
  now()::date,
  'hr',
  '<paste the auth.uid from the user you just created in Supabase Auth>'
);
```

**Step 5: Configure environment variables**
```
# .env (copy from .env.example and fill in)
VITE_SUPABASE_URL=https://xxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```
Find these in your Supabase project: Settings → API → Project URL and anon public key.

**Step 6: Run the app**
```bash
npm install
npm run dev
```

---

## 11. Data Flow Diagrams

### Authentication Flow

```
Browser                    AuthContext              Supabase Auth      employees table
   │                           │                         │                    │
   │──── App loads ────────────▶│                         │                    │
   │                           │── getSession() ─────────▶│                    │
   │                           │◀── session / null ───────│                    │
   │                           │── if session:            │                    │
   │                           │   fetch employee record ──────────────────────▶│
   │                           │◀──────────────────────────────── { role, ... }─│
   │                           │── set user + role in state                     │
   │◀── render correct UI ─────│                                                │
```

### Leave Request Flow

```
Employee (MyLeaves)         leaves.js              Supabase DB           HR (Leaves)
      │                        │                       │                      │
      │── fill form ──────────▶│                       │                      │
      │                        │── applyLeave() ───────▶│                      │
      │                        │                       │── INSERT leave_request│
      │                        │◀── success ───────────│                      │
      │◀── toast + new row ────│                       │                      │
      │                        │                       │                      │
      │                        │                       │◀─ getAllLeaves() ─────│
      │                        │                       │── returns request ───▶│
      │                        │                       │                      │
      │                        │                       │◀─ updateStatus('Approved')
      │                        │                       │── UPDATE status ──────│
      │                        │                       │── success ────────────▶
```

### Payroll Generation Flow

```
HR (Payroll page)         payroll.js           attendance table      payroll table
      │                       │                      │                    │
      │── select month+year ─▶│                      │                    │
      │── click Generate ─────▶│                      │                    │
      │                       │── check existing ───────────────────────▶│
      │                       │◀── none found ──────────────────────────│
      │                       │── fetch all employees                    │
      │                       │── for each employee:                     │
      │                       │   count Present/Absent ──────────────────▶│
      │                       │◀─────────────────── attendance counts ───│
      │                       │── calculate deductions + net_salary      │
      │                       │── bulk INSERT ──────────────────────────▶│
      │                       │◀── success ─────────────────────────────│
      │◀── table renders ─────│                                          │
```

---

## 12. Error Handling Strategy

### Levels of error handling

**Level 1 — Client-side validation** (before any API call)
- Form fields: check required, format, length, match
- Show inline error messages under the relevant field
- The API is never called if client validation fails

**Level 2 — Supabase function errors** (inside `src/supabase/*.js`)
- All Supabase calls return `{ data, error }` — never throw
- Functions return `{ success: false, error: error.message }` on failure
- Functions return `{ success: true, data }` on success
- No `try/catch` needed in pages — just check `result.success`

**Level 3 — Page-level error handling** (inside page components)
- Pages check `result.success` after every Supabase call
- On success: show success toast, update local state
- On failure: show error toast with the error message from Supabase
- Modals stay open on failure (so the user can correct and retry)
- Tables refresh after successful write operations

### Toast Usage Reference

| Situation | Toast type | Example message |
|---|---|---|
| Record added successfully | success | "Employee added successfully" |
| Record updated successfully | success | "Changes saved" |
| Record deleted | success | "Employee deleted" |
| Leave approved/rejected | success | "Leave approved" |
| Payroll generated | success | "Payroll generated for January 2025" |
| Validation error (API level) | error | "Employee ID already exists" |
| Network / Supabase error | error | "Something went wrong. Please try again." |
| Duplicate payroll attempt | error | "Payroll for January 2025 already exists" |
| Export CSV clicked | info | "Export feature coming soon" |

### Empty States

Every DataTable must show a meaningful empty state message when there is no data:

| Page / Table | Empty state message |
|---|---|
| Employees table | "No employees found. Add your first employee." |
| Departments grid | "No departments yet. Add your first department." |
| Attendance history | "No attendance records found for the selected filters." |
| Leave requests (HR) | "No leave requests found." |
| Payroll table | "No payroll generated for this month. Click Generate Payroll." |
| My Attendance table | "No attendance records yet." |
| My Salary table | "No salary records available yet." |
| My Leaves table | "You haven't applied for any leave yet." |

---

## 13. Component Responsibilities

A quick reference for what each shared component does and does not own.

| Component | Owns | Does NOT own |
|---|---|---|
| `Sidebar` | Navigation links, active state, logout button, user name/role display | Page content, data fetching |
| `Header` | Page title display, user avatar + name + role badge | Navigation, actions |
| `Modal` | Overlay backdrop, white card, close button, scroll lock | Form content, submit logic |
| `StatusBadge` | Color mapping, pill styling | Data fetching, state |
| `DataTable` | Table rendering, alternating rows, pagination controls, empty state | Data fetching, filtering |
| `Toast` | Notification display, auto-dismiss timer, stack management | Triggering conditions (pages trigger via `useToast()`) |
| `ConfirmDialog` | Warning display, Confirm/Cancel buttons | What happens on confirm (passed as `onConfirm` prop) |
| `AuthContext` | User state, role, session, signOut function | UI rendering |
| `AppRoutes` | Route definitions, ProtectedRoute logic | Component implementations |

---

*This document is complete and final. No features, pages, or modules exist in this application beyond what is described here. If you are an AI agent generating code for this project, use this document as your authoritative reference — do not invent features, add pages, or deviate from the folder structure described in Section 4.*
