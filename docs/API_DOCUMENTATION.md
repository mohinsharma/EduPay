# EduPay 2.0 — REST API Documentation

## 1. Architecture Overview

- **Protocol**: HTTP/1.1 over TLS (HTTPS in production)
- **Base URL**: `http://localhost:5000/api`
- **Data Format**: `application/json`
- **Authentication**: JWT Bearer Token (`Authorization: Bearer <token>`) or HTTP-only cookie (`edupay_token`)
- **Roles**: `student` and `admin`

---

## 2. Authentication Endpoints

### 2.1 Student Registration
Creates a verified student profile, associated user account, and initial term invoice.

- **Endpoint**: `POST /api/auth/register`
- **Public**: Yes (Rate-limited: 15 req / 10 min)
- **Request Body**:
```json
{
  "name": "Maya Chen",
  "rollNo": "2024209",
  "email": "maya.chen@edupay.edu",
  "phone": "+91 98765 43210",
  "department": "Computer Science & Engineering",
  "semester": "1st Semester",
  "password": "studentPassword123"
}
```
- **Response (201 Created)**:
```json
{
  "success": true,
  "message": "Student account registered successfully.",
  "token": "eyJhbGciOiJIUzI1NiIsIn...",
  "user": {
    "id": "STU-2024-006",
    "userId": 7,
    "studentId": 6,
    "name": "Maya Chen",
    "email": "maya.chen@edupay.edu",
    "rollNo": "2024209",
    "role": "student"
  }
}
```

### 2.2 User Login
Authenticates either a student (using roll number or college email) or an administrator (using email).

- **Endpoint**: `POST /api/auth/login`
- **Public**: Yes (Rate-limited: 15 req / 10 min)
- **Request Body**:
```json
{
  "identifier": "alex.student@edupay.edu",
  "password": "student123",
  "role": "student"
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsIn...",
  "user": {
    "id": "STU-1",
    "userId": 2,
    "studentId": 1,
    "name": "Alex Vance",
    "email": "alex.student@edupay.edu",
    "role": "student",
    "phone": "+91 98765 43210",
    "avatar": "assets/images/student_female_2.jpg",
    "rollNo": "2024CS108",
    "department": "Computer Science & Engineering",
    "semester": "6th Semester",
    "academicYear": "2024 - 2025"
  }
}
```

### 2.3 User Logout
Invalidates the HTTP-only cookie and clears the session.

- **Endpoint**: `POST /api/auth/logout`
- **Headers**: `Authorization: Bearer <token>`
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Signed out successfully."
}
```

### 2.4 Active Session Profile
Retrieves current authenticated identity.

- **Endpoint**: `GET /api/auth/me`
- **Headers**: `Authorization: Bearer <token>`
- **Response (200 OK)**:
```json
{
  "success": true,
  "user": { ... }
}
```

---

## 3. Student Endpoints (Enforces `role: student`)

All student endpoints require `Authorization: Bearer <token>` with `role: student`. Access is strictly isolated to the authenticated student's own records (preventing IDOR).

### 3.1 Student Dashboard
- **Endpoint**: `GET /api/student/dashboard`
- **Response (200 OK)**:
```json
{
  "success": true,
  "student": {
    "id": "STU-2024-001",
    "name": "Alex Vance",
    "rollNo": "2024CS108",
    "email": "alex.student@edupay.edu",
    "department": "Computer Science & Engineering",
    "semester": "6th Semester"
  },
  "metrics": {
    "totalFees": 87000.00,
    "paidAmount": 62000.00,
    "pendingAmount": 25000.00,
    "scholarshipDiscount": 15000.00,
    "penaltyAmount": 500.00,
    "dueDate": "2026-10-15",
    "paymentPercentage": 71
  },
  "recentTransactions": [ ... ],
  "notifications": [ ... ]
}
```

### 3.2 Student Fee Structure
- **Endpoint**: `GET /api/student/fees`
- **Response (200 OK)**:
```json
{
  "success": true,
  "currentInvoice": {
    "id": 1,
    "invoice_number": "INV-2024-001-SEM6",
    "semester": "6th Semester",
    "tuition_fee": 65000.00,
    "hostel_fee": 25000.00,
    "library_fee": 3500.00,
    "exam_fee": 2500.00,
    "technology_fee": 4000.00,
    "sports_fee": 1500.00,
    "gross_amount": 101500.00,
    "scholarship_discount": 15000.00,
    "penalty_amount": 500.00,
    "net_payable": 87000.00,
    "paid_amount": 62000.00,
    "outstanding": 25000.00,
    "status": "Partial",
    "due_date": "2026-10-15"
  }
}
```

### 3.3 Student Payment History
- **Endpoint**: `GET /api/student/payments?search={query}&limit={n}&offset={n}`
- **Response (200 OK)**:
```json
{
  "success": true,
  "payments": [
    {
      "id": "TXN-984210",
      "amount": 40000.00,
      "method": "UPI (Google Pay)",
      "reference": "UPI/283918239102",
      "status": "Successful",
      "date": "2026-08-10 11:24:00",
      "receiptId": "REC-984210"
    }
  ]
}
```

### 3.4 Official Receipts
- **Endpoint**: `GET /api/student/receipts`
- **Response (200 OK)**:
```json
{
  "success": true,
  "receipts": [
    {
      "id": "REC-984210",
      "transactionId": "TXN-984210",
      "amount": 40000.00,
      "amountWords": "Forty Thousand Rupees Only",
      "date": "2026-08-10 11:25:00",
      "method": "UPI (Google Pay)",
      "reference": "UPI/283918239102",
      "category": "Semester Tuition Fee",
      "semester": "6th Semester",
      "studentName": "Alex Vance",
      "rollNo": "2024CS108",
      "department": "Computer Science & Engineering"
    }
  ]
}
```

### 3.5 Scholarship Application
- **Endpoint**: `POST /api/student/scholarships`
- **Request Body**:
```json
{
  "name": "Dean’s Merit Fellowship",
  "category": "Academic Excellence",
  "gpa": "9.4",
  "appliedAmount": 15000,
  "remarks": "Ranked in top 3% percentile."
}
```
- **Response (201 Created)**: Returns created scholarship application object.

---

## 4. Payment Gateway Endpoints

### 4.1 Create Payment Order
Validates payable amount on server from MySQL before creating gateway order.

- **Endpoint**: `POST /api/payments/orders`
- **Headers**: `Authorization: Bearer <student_token>`
- **Request Body**:
```json
{
  "invoiceId": 1,
  "amount": 25000
}
```
- **Response (201 Created)**:
```json
{
  "success": true,
  "message": "Payment order created successfully.",
  "order": {
    "orderId": "order_mock_7fa832b01e",
    "orderNumber": "ORD-17290001-104",
    "amountPaise": 2500000,
    "amountInr": 25000.00,
    "currency": "INR",
    "keyId": "rzp_test_YourTestKey",
    "isMock": false
  }
}
```

### 4.2 Verify & Capture Payment
Cryptographically validates signature and updates ledger inside an ACID transaction.

- **Endpoint**: `POST /api/payments/verify`
- **Headers**: `Authorization: Bearer <student_token>`
- **Request Body**:
```json
{
  "invoiceId": 1,
  "razorpayOrderId": "order_mock_7fa832b01e",
  "razorpayPaymentId": "pay_test_984212",
  "razorpaySignature": "sig_mock_order_mock_7fa832b01e",
  "method": "UPI (Google Pay)",
  "reference": "UPI/283918239102"
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Payment verified and credited to fee ledger.",
  "transaction": {
    "paymentId": 7,
    "paymentNumber": "TXN-741920",
    "receiptNumber": "REC-741920",
    "amount": 25000.00,
    "invoice": {
      "id": 1,
      "netPayable": 87000.00,
      "paidAmount": 87000.00,
      "status": "Paid",
      "outstanding": 0.00
    }
  }
}
```

### 4.3 Webhook Gateway Event
- **Endpoint**: `POST /api/webhooks/razorpay`
- **Headers**: `X-Razorpay-Signature: <hmac_hex>`
- **Payload**: Raw JSON payload from Razorpay
- **Response (200 OK)**: `{ "status": "ok" }`

### 4.4 Create Payment QR Code (Student)
- **Endpoint**: `POST /api/payments/qr/create`
- **Headers**: `Authorization: Bearer <student_token>`
- **Request Body**:
```json
{
  "invoiceId": 1,
  "amount": 5000,
  "purpose": "Academic Term Fee"
}
```
- **Response (201 Created)**: Returns `qrCodeId`, `payableAmount`, `qrImageData` (PNG Data URL), `paymentUrl`, and `expiresAt`.

### 4.5 Inspect QR Payment Status
- **Endpoint**: `GET /api/payments/qr/:qrId/status`
- **Headers**: `Authorization: Bearer <token>`
- **Response (200 OK)**: Returns `{ "qrCodeId": "...", "status": "active"|"paid"|"expired", "isSettled": true|false }`.

### 4.6 Generate Institutional Utility QR (Admin)
- **Endpoint**: `POST /api/payments/qr/general`
- **Headers**: `Authorization: Bearer <admin_token>`
- **Request Body**:
```json
{
  "textOrUrl": "https://edupay.college.edu/admissions",
  "purpose": "2026 Admissions Prospectus"
}
```
- **Response (201 Created)**: Returns high-resolution general utility QR Data URL.

---

## 5. Administrative Endpoints (Enforces `role: admin`)

### 5.1 Admin Dashboard Aggregates
- **Endpoint**: `GET /api/admin/dashboard`
- **Response (200 OK)**: High-level analytics, departmental collection stats, and monthly bars.

### 5.2 Students Directory
- **Endpoint**: `GET /api/admin/students?search={q}&department={dept}&limit={n}&offset={n}`
- **Response (200 OK)**: Paginated array of enrolled students with live fee ledgers.

### 5.3 Provision Student
- **Endpoint**: `POST /api/admin/students`
- **Request Body**: `{ name, rollNo, email, department, semester, fees: { ... } }`

### 5.4 Review Scholarship (Approve / Reject)
- **Endpoint**: `PATCH /api/admin/scholarships/:id`
- **Request Body**:
```json
{
  "action": "approve",
  "approvedAmount": 15000,
  "remarks": "Full grant approved by Dean."
}
```

### 5.5 Levy Institutional Penalty
- **Endpoint**: `POST /api/admin/penalties`
- **Request Body**:
```json
{
  "studentId": "2024CS108",
  "amount": 500,
  "reason": "Late lab kit return"
}
```

### 5.6 Waive Penalty
- **Endpoint**: `DELETE /api/admin/penalties/:id`
- **Response (200 OK)**: Removes penalty and deducts surcharge from student fee invoice.

### 5.7 Reports
- **Endpoint**: `GET /api/admin/reports/collections`
- **Endpoint**: `GET /api/admin/reports/pending-fees`
