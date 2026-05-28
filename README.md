# PeopleDesk Employee Management App

PeopleDesk is a web-based employee management system built with React, Vite, and Supabase. It is designed to help small and medium-sized organizations manage employee records, departments, attendance, leave requests, and payroll from one simple interface.

## Overview

This application provides two main user experiences:

- HR dashboard for administrators
- Employee self-service area for staff members

The project is structured to keep the interface clean, the data flow organized, and the role-based access clear.

## Main Features

### HR Features
- View dashboard summaries
- Manage employee records
- Manage departments
- Track attendance
- Review and approve leave requests
- Generate payroll-related information

### Employee Features
- View personal overview
- Access profile details
- Review attendance history
- View salary information
- Submit leave requests

## Technology Stack

- React 18
- Vite 5
- React Router v6
- Plain CSS for styling
- Supabase for authentication and database access
- Lucide React for icons

## Project Structure

- src/pages: all screen pages for public, HR, and employee views
- src/components: reusable UI components such as modals, tables, sidebar, toast, and status badges
- src/context: authentication context and global user state
- src/supabase: helper modules for Supabase auth and data operations
- src/routes: route definitions and role-based access logic
- design: design references and styling guidance
- sql_batches: SQL scripts and sample data used for database setup

## Prerequisites

Before running this project, make sure you have the following installed:

- Node.js version 18 or newer
- npm version 9 or newer

## Installation

1. Open the project folder:

   cd employee-management-app

2. Install dependencies:

   npm install

## Environment Configuration

This project uses Supabase. Create a .env file in the project root using the example file as a guide.

Copy the template:

cp .env.example .env

Then update the values with your own Supabase credentials:

- VITE_SUPABASE_URL
- VITE_SUPABASE_ANON_KEY

If these values are not provided, the app falls back to a mock Supabase setup for local development.

## Running the Application

Start the development server:

npm run dev

Then open the local URL shown by Vite in your browser.

## Building for Production

Create a production build:

npm run build

Preview the production build locally:

npm run preview

## How the App Works

The application uses a role-based flow:

- HR users can access the management area under /hr
- Employee users can access the self-service area under /employee
- Public users can view the landing page, sign in, and sign up pages

Authentication state is managed through the app context, and access to protected routes is controlled by the route configuration.

## Database and Backend Notes

The project relies on Supabase for:

- user authentication
- employee and department data
- attendance tracking
- leave requests
- payroll-related data

The database SQL scripts in the sql_batches folder provide examples and reference data that can be useful during setup and testing.

## Documentation References

This project includes additional documentation in:

- Project_Details.md for the full product and architecture overview
- design/DESIGN_SYSTEM.md for visual and styling guidance

## Notes for Developers

- Keep UI logic and CSS close to the related component files.
- Use the Supabase helper modules in src/supabase instead of calling the database directly from pages.
- Follow the existing route and role-based structure when adding new features.

## Summary

PeopleDesk is a practical and focused HR management solution for teams that want a simple, browser-based tool to manage core employee operations without relying on heavy enterprise software.
