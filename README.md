# EduPay 2.0 — Education Fee Management & Payment Platform

EduPay 2.0 is an enterprise-grade, full-stack college fee management and digital payment web application. Built with a Node.js/Express backend, MySQL 8.0 relational database, and responsive dark-mode fintech interface, it delivers real-time fee calculation, server-verified Razorpay payments, printable receipts, scholarship application queues, penalty management, and analytical reports.

---

## 1. System Architecture

- **Frontend**: Vanilla HTML5, CSS3 (Modern dark fintech theme), Vanilla JavaScript (ES6+), optional React micro-components
- **Backend**: Node.js & Express REST API (`backend/src/`)
- **Database**: MySQL 8.0+ InnoDB (`edupay` database)
- **Security**: Bcrypt password hashing, JWT Bearer authentication, HTTP-only cookies, Helmet CSP, parameterized queries
- **Payments**: Razorpay Standard Checkout in Test Mode with HMAC-SHA256 server signature verification, raw-body webhook support, and development test adapter

---

## 2. Quick Start Guide

### Prerequisites
1. **Node.js**: v18.0.0 or higher (v24.x tested)
2. **MySQL Server**: v8.0 or higher (Running on localhost:3306)

### Step 1: Install Dependencies
Open a terminal in the project root:
```bash
cd backend
npm install
cd ..
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `backend/.env` (already created with your local credentials):
```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=root123
DB_NAME=edupay
JWT_SECRET=edupay_super_secure_jwt_secret_key_minimum_32_characters_long_2026
ENABLE_MOCK_PAYMENT_FALLBACK=true
```

### Step 3: Initialize Database Schema & Seed Data
Execute the SQL files using MySQL client:
```powershell
Get-Content ".\database\schema.sql" | & "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -proot123
Get-Content ".\database\seed.sql" | & "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -proot123
```
*(Or import `database/schema.sql` and `database/seed.sql` via MySQL Workbench).*

### Step 4: Start the Server
From the root directory:
```bash
npm start
```
The server will start at:
- **Application Portal**: [http://localhost:5000](http://localhost:5000)
- **Sign In Page**: [http://localhost:5000/login.html](http://localhost:5000/login.html)
- **Health Check**: [http://localhost:5000/health](http://localhost:5000/health)

---

## 3. Demonstration Credentials

| Role | Name | Roll Number / Identifier | Password | Access Portal |
| :--- | :--- | :--- | :--- | :--- |
| **Administrator** | Dr. Arthur Sterling | `admin@edupay.edu` | `admin123` | [Admin Portal](http://localhost:5000/login.html?role=admin) |
| **Student (CSE)** | Alex Vance | `2024CS108` or `alex.student@edupay.edu` | `student123` | [Student Portal](http://localhost:5000/login.html) |
| **Student (ECE)** | Priya Sharma | `2024EC142` or `priya.s@edupay.edu` | `student123` | [Student Portal](http://localhost:5000/login.html) |
| **Student (Mech)** | Rohan Mehta | `2024ME089` or `rohan.m@edupay.edu` | `student123` | [Student Portal](http://localhost:5000/login.html) |
| **Student (IT)** | Ananya Iyer | `2024IT055` or `ananya.i@edupay.edu` | `student123` | [Student Portal](http://localhost:5000/login.html) |
| **Student (Civil)** | Devraj Patel | `2024CV031` or `devraj.p@edupay.edu` | `student123` | [Student Portal](http://localhost:5000/login.html) |

---

## 4. Running Automated Tests

Run the complete 17-test verification suite:
```bash
npm test
```
Or directly from `backend/`:
```bash
cd backend
npm test
```

Tests cover:
- Bcrypt password verification & salt validation
- Role-based authorization isolation (Student blocked from Admin endpoints)
- Unauthenticated access rejection (401)
- Authoritative financial calculation logic & overpayment prevention
- Cryptographic HMAC-SHA256 signature verification
- End-to-end payment order creation, verification, ledger settlement, and idempotent receipt generation

---

## 5. Razorpay Payment Gateway Setup

EduPay 2.0 supports two payment operational modes:

### Mode A: Test Mode with Real Razorpay Credentials
To use active Razorpay Test credentials:
1. Create a free account at [Razorpay Dashboard](https://dashboard.razorpay.com/).
2. Switch to **Test Mode**.
3. Generate **Key ID** and **Key Secret** under *Settings → API Keys*.
4. Update `backend/.env`:
   ```env
   RAZORPAY_KEY_ID=rzp_test_YourGeneratedKeyId
   RAZORPAY_KEY_SECRET=YourGeneratedKeySecret
   RAZORPAY_WEBHOOK_SECRET=YourWebhookSecret
   ENABLE_MOCK_PAYMENT_FALLBACK=false
   ```
5. Restart the server. The checkout modal will open Razorpay's official hosted card/UPI modal.

### Mode B: Development Test Adapter (Zero-Config Active Default)
When `ENABLE_MOCK_PAYMENT_FALLBACK=true` (the default setting), the backend creates simulated test orders, verifies cryptographic HMAC signatures, atomically updates MySQL invoices, and generates official receipts with zero external account dependencies.

---

## 6. Project Directory Map

```text
EduPay 2.0/
├── backend/
│   ├── src/
│   │   ├── config/          # MySQL connection pool & Razorpay SDK adapter
│   │   ├── controllers/     # Auth, student, admin, fee, payment, webhook, report handlers
│   │   ├── middleware/      # JWT auth, rate limiting, error sanitization
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # Atomic transactions, signature verification, audit logs
│   │   ├── app.js           # Express app, Helmet CSP, CORS, static hosting
│   │   └── server.js        # Server entry point
│   ├── tests/               # Automated unit & integration tests
│   ├── .env.example         # Environment template
│   └── package.json         # Backend dependencies
├── database/
│   ├── schema.sql           # MySQL 8.0 relational schema, foreign keys, views
│   ├── seed.sql             # Relational seed data with bcrypt passwords
│   └── reports.sql          # Analytical SQL queries (JOINs, aggregates, aging)
├── docs/
│   ├── PROJECT_AUDIT.md     # Phase 1 complete architectural audit
│   ├── DATABASE_DESIGN.md   # ER diagram, data dictionary & integrity strategy
│   ├── API_DOCUMENTATION.md # REST API endpoint specifications
│   ├── SECURITY.md          # Defense-in-depth threat mitigations
│   └── TEST_REPORT.md       # Automated test execution report
├── css/                     # Preserved dark-mode fintech stylesheets
├── js/
│   ├── api.js               # Centralized async API client
│   ├── auth.js              # Session & profile helpers
│   ├── payments.js          # Payment integration & verification controller
│   ├── student.js           # Student dashboard controller
│   ├── admin.js             # Admin dashboard controller
│   └── app.js               # Toast alerts, modals, and formatters
├── index.html               # Public landing page
├── login.html               # Secure login interface (Student & Admin)
├── signup.html              # Student registration portal
├── student-dashboard.html   # Authenticated student portal
├── admin-dashboard.html     # Authenticated admin operations portal
├── package.json             # Root npm scripts
└── README.md                # System documentation
```
