# EduPay 2.0 — Comprehensive Project Audit

## 1. Executive Summary

EduPay 2.0 was initially developed as a sophisticated frontend UI prototype for a college fee management system. It features a modern fintech dark-mode interface with public marketing pages, student dashboards, administrative controls, receipt previews, and notification systems. However, all data handling previously relied on browser `localStorage`, hardcoded credentials, client-side mutations, and simulated payment workflows.

This audit details the existing state, identified security vulnerabilities, mock behaviors, and the systematic implementation plan to transition EduPay 2.0 into an enterprise-grade, secure, database-backed full-stack web application.

---

## 2. Inventory of Existing Project Files

| File / Directory | Nature | Current State | Target State |
| :--- | :--- | :--- | :--- |
| `index.html` | Public Landing Page | Static HTML with navigation to login & signup | Preserved UI; dynamic session status in navbar |
| `login.html` | Authentication Interface | Role tabs (Student/Admin), hardcoded suggestions, calls `EduPayAuth.loginRoleBased` | Connect to backend `/api/auth/login`, secure session cookies/JWT, remove plaintext credential autofill |
| `signup.html` | Registration Notice | Static notice informing public self-registration is closed | Connect with `/api/auth/register` API for eligible students while keeping institutional notice styling |
| `student-dashboard.html` | Student Portal | Tabs for Overview, Fees, Payments, Receipts, Scholarships, Profile, Modals | Replace `localStorage` reads with asynchronous `/api/student/*` endpoints; real payment gateway integration |
| `admin-dashboard.html` | Admin Portal | Tabs for Overview, Students, Fees, Ledger, Scholarships, Penalties, Reports, Profile | Replace `localStorage` mutations with `/api/admin/*` endpoints; real SQL analytics |
| `css/style.css` | Design System | Comprehensive CSS variables, colors, buttons, inputs, utilities | Preserved intact |
| `css/dashboard.css` | Dashboard Layouts | Grid layouts, sidebar styling, table styles, card styles | Preserved intact |
| `css/responsive.css` | Media Queries | Responsive mobile drawer, stacked elements | Preserved intact |
| `js/app.js` | UI Utilities | Toast alerts, modal controller, formatting | Keep UI utilities; add API request client with auth token handling |
| `js/data.js` | Mock Data Store | 770 lines of static JSON data, `localStorage` read/writes, client-side balance mutations | Deprecate client-side persistence in favor of REST API service |
| `js/auth.js` | Client-Side Auth | `localStorage` sessions, auto-login fallback, plaintext passwords | Replace with server-side authentication, JWT/secure cookies, RBAC enforcement |
| `js/payments.js` | Payment Simulation | Random `TXN-` generation, `setTimeout` artificial delays, unverified credit mutations | Integrate Razorpay Checkout SDK, server-side order generation, HMAC SHA256 signature verification, webhook processing |
| `js/student.js` | Student UI Controller | Binds UI events, renders dashboard from `EduPayData`, auto-authenticates first student if unauthenticated | Refactor to fetch data asynchronously from `/api/student/*`, remove auto-login bypass |
| `js/admin.js` | Admin UI Controller | Admin dashboard rendering, auto-authenticates default admin if unauthenticated | Refactor to fetch data asynchronously from `/api/admin/*`, enforce role authorization |

---

## 3. Analysis of Features

### 3.1 Fully Implemented Features (Frontend UI/UX)
- Responsive dark-theme dashboard design (Fintech styling with CSS custom properties).
- Tab navigation for Student and Admin portals.
- Modal dialogues for payments, receipts, student creation, fee assignment, scholarships, and penalties.
- Toast notifications and input formatting (INR currency, credit card numbers, expiry dates).
- Printable receipt modal layout with Indian number-to-words conversion.

### 3.2 Partially Implemented / Client-Only Features
- **Student Profile & Dashboard**: Data renders accurately but is sourced from `localStorage.getItem('edupay_data_v2')`.
- **Fee Breakdown**: Line items are calculated via client JavaScript; any user can manipulate browser memory.
- **Scholarship & Penalty Management**: Approvals and deductions occur strictly in `localStorage`.
- **Transaction History**: Displays previous payments, but all entries are stored in browser storage.

### 3.3 Simulated / Fabricated Features
- **Payment Gateway (`js/payments.js`)**:
  - Uses `setTimeout` timers (800ms, 1000ms) to simulate NPCI / Bank verification.
  - Generates fake transaction IDs (`TXN-${Math.floor(100000 + Math.random() * 900000)}`) and fake reference numbers (`UPI/...`).
  - Immediately updates `student.paidAmount` in the browser without any bank verification.
- **Session Bypass (`js/student.js` & `js/admin.js`)**:
  - `initStudentDashboard()` automatically creates a session for the first student (`STU-2024-001`) if no session is active.
  - `initAdminDashboard()` automatically creates an admin session for `Dr. Arthur Sterling` if no session is active, bypassing all authentication.
- **Recent Logins**: Stores passwords in plaintext in `localStorage` under `edupay_recent_logins`.

### 3.4 Missing Backend Features
1. Express/Node.js REST API server with connection pool to MySQL.
2. Normalized MySQL database schema with foreign keys, checks, and unique transaction constraints.
3. Password hashing using `bcrypt` (currently plaintext passwords `student123` and `admin123`).
4. Server-side session verification via JWT or secure cookies.
5. Authoritative server-side fee, scholarship, and penalty calculation engine.
6. Razorpay order generation and HMAC SHA256 signature verification.
7. Razorpay webhook handler with raw body verification.
8. Database transaction management (`START TRANSACTION`, `COMMIT`, `ROLLBACK`) for payment processing.
9. Audit log system tracking sensitive student, fee, and payment modifications.
10. SQL analytical reports (Collections, Department breakdowns, Overdue aging).
11. Automated test suite for authentication, authorization, payments, and data integrity.

---

## 4. Security Vulnerabilities Identified

1. **Broken Access Control & Insecure Direct Object References (IDOR)**:
   - Client scripts access any record without authorization.
   - Any visitor opening `admin-dashboard.html` receives an administrator session automatically.
2. **Plaintext Password Storage**:
   - `DEFAULT_DATA` in `js/data.js` and `js/auth.js` contains plaintext passwords (`admin123`, `student123`).
   - `saveRecentLogin()` writes passwords directly into `localStorage`.
3. **Financial Amount Manipulation**:
   - The payable amount is calculated in client JS and passed into payment routines. An attacker can set `amount: 1` and mark ₹65,000 in tuition as paid.
4. **Lack of Server-Side Verification**:
   - No payment signatures are validated; transactions are created on client demand.
5. **No Database Integrity**:
   - Without a DBMS, foreign key constraints, uniqueness of payment references, and atomic balance deductions do not exist.
6. **No Audit Trail**:
   - Changes to fee structures, penalties, and scholarships leave no immutable log.

---

## 5. Required Implementation Plan

1. **Database Architecture**:
   - Design and execute `database/schema.sql` on MySQL 8.0 with tables for Users, Students, Courses, Fee Structures, Invoices, Payments, Scholarships, Penalties, Receipts, Audit Logs, and Webhook Events.
   - Populate `database/seed.sql` with realistic data and hashed passwords (`bcrypt`).
   - Provide `database/reports.sql` with analytical queries.
2. **Backend Development (`backend/`)**:
   - Initialize Node.js Express service with modular architecture (`config`, `middleware`, `routes`, `controllers`, `services`, `repositories`, `validators`, `utils`).
   - Implement `mysql2/promise` connection pool with environment variables.
   - Implement JWT authentication with HTTP-only cookies and Bearer token fallback.
   - Implement role-based authorization middleware (`requireAuth`, `requireRole('admin')`, `requireRole('student')`).
   - Implement Razorpay checkout order creation, signature verification, and raw webhook handling.
   - Implement development payment adapter for offline/local verification.
3. **Frontend Integration (`js/api.js`, `js/student.js`, `js/admin.js`, `login.html`)**:
   - Create unified API client (`js/api.js`) to handle headers, token storage, and standardized error handling.
   - Remove automatic session creation from dashboard initialization.
   - Redirect unauthenticated users strictly to `login.html`.
   - Connect student dashboard to authoritative `/api/student/*` endpoints.
   - Connect admin dashboard to `/api/admin/*` endpoints.
   - Integrate Razorpay Checkout (`https://checkout.razorpay.com/v1/checkout.js`) with server order creation and verification.
4. **Testing & Verification**:
   - Write comprehensive automated tests for auth, RBAC, payment signature verification, fee calculations, and transaction rollbacks.
   - Execute tests and document findings in `docs/TEST_REPORT.md`.
5. **Documentation**:
   - Deliver `docs/DATABASE_DESIGN.md`, `docs/API_DOCUMENTATION.md`, `docs/SECURITY.md`, and root `README.md`.
