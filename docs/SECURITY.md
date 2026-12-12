# EduPay 2.0 — Application Security Architecture

## 1. Security Architecture Principles

EduPay 2.0 adheres to the principle of **defense in depth** across all layers of the application stack:

```
[ Browser / Client ]
       │ HTTPS / TLS 1.3
       ▼
[ Helmet Security Headers & Content Security Policy ]
       │ In-Memory Rate Limiting (15 req / 10m)
       ▼
[ JWT & RBAC Middleware (Role Isolation: student vs admin) ]
       │ Server-side Input Validation
       ▼
[ Authoritative Calculation Engine (No client trust) ]
       │ Cryptographic Verification (HMAC-SHA256)
       ▼
[ ACID Transactions with Row-Level Locking (InnoDB FOR UPDATE) ]
       │ Parameterized SQL Statements (? placeholders)
       ▼
[ MySQL 8.0 Normalized Relational DBMS with CHECK & FK Constraints ]
```

---

## 2. Threat Vector Mitigations

### 2.1 SQL Injection Prevention
- **Risk**: Attackers injecting arbitrary SQL clauses through search bars, identifiers, or payment amounts.
- **Mitigation**: All database queries without exception utilize parameterized queries (`?` placeholders) managed by `mysql2/promise`. Input parameters are passed as separate arrays to the MySQL binary protocol. String concatenation of untrusted input into SQL queries is strictly banned.

### 2.2 Broken Access Control & IDOR Prevention
- **Risk**: A student attempting to view or pay invoices belonging to other students by tampering with parameters (`student_id=2`).
- **Mitigation**:
  - The student's database primary key (`studentId`) is resolved directly from the authenticated server-side JWT session (`req.user.studentId`).
  - Student queries enforce `WHERE student_id = ?` using `req.user.studentId`.
  - Administrative routes are protected by `requireRole('admin')`, ensuring students receive HTTP 403 Forbidden if attempting to access administrative dashboards or reports.

### 2.3 Financial Amount Manipulation Prevention
- **Risk**: An attacker intercepting checkout and sending `amount: 1` to clear a ₹65,000 tuition balance.
- **Mitigation**:
  - The payable amount is calculated server-side from `student_fee_invoices` in MySQL.
  - The payment order amount is verified against the authoritative database balance:
    $$\text{outstanding} = \text{net\_payable} - \text{paid\_amount}$$
  - The backend rejects any payment order where `amount > outstanding`.
  - During verification, the payment amount credited to the invoice is derived strictly from the verified gateway order record, never from client input.

### 2.4 Cryptographic Verification of Payments
- **Risk**: Fabricating fake payment IDs or forging payment success callbacks.
- **Mitigation**:
  - Razorpay Standard Checkout returns `razorpay_order_id`, `razorpay_payment_id`, and `razorpay_signature`.
  - The backend computes an HMAC-SHA256 hash using the secret key:
    $$\text{Expected Signature} = \text{HMAC-SHA256}(\text{order\_id} \mathbin{\Vert} \text{payment\_id}, \text{key\_secret})$$
  - The signature is validated using `crypto.timingSafeEqual` to prevent timing attacks.
  - Only when the signature matches does the backend open an ACID transaction to credit the fee ledger.

### 2.5 Double-Spending & Idempotent Processing
- **Risk**: Simultaneous duplicate checkout callbacks or duplicate webhook notifications crediting a single payment twice.
- **Mitigation**:
  - `gateway_payment_id` is defined as a `UNIQUE` key on the `payments` table.
  - If a payment ID already exists in the database, the operation short-circuits gracefully, returning the existing receipt without incrementing `paid_amount`.
  - Webhook event IDs are tracked in `webhook_events` with a `UNIQUE` key. Duplicate deliveries are logged and rejected with HTTP 200.

### 2.6 Password Security & Plaintext Elimination
- **Risk**: Database breaches exposing stored credentials; browser storage leaks.
- **Mitigation**:
  - Passwords are salted and hashed using `bcrypt` (10 rounds) before persistence.
  - Legacy plaintext storage in `localStorage` (`edupay_recent_logins` with passwords) has been purged. Credential suggestions only store the user's name and identifier, requiring re-entry of the password.

### 2.7 Brute-Force & Credential Stuffing Protection
- **Risk**: Automated dictionary attacks on student roll numbers or email addresses.
- **Mitigation**: An in-memory sliding-window rate limiter restricts `/api/auth/login` and `/api/auth/register` to a maximum of 15 attempts per 10 minutes per IP address.

### 2.8 Content Security Policy & XSS Prevention
- **Risk**: Malicious script injection stealing JWT tokens or manipulating DOM tables.
- **Mitigation**:
  - `helmet` configures restrictive Content Security Policy (CSP) headers, allowing scripts only from self and trusted payment CDNs (`checkout.razorpay.com`).
  - Dynamic user-supplied text (such as student names, remarks, and fee descriptions) is sanitized using `escapeHTML()`.

---

## 3. Security Audit Checklist

| Security Control | Implementation | Verification Status |
| :--- | :--- | :--- |
| **Parameterized Queries** | `mysql2/promise` with `?` placeholders | Verified across all controllers |
| **Password Hashing** | `bcryptjs` 10 rounds | Verified via `tests/auth.test.js` |
| **Token Authentication** | JWT with 24-hour expiration | Verified via `tests/auth.test.js` |
| **RBAC Enforcement** | `requireRole('admin')` & `requireRole('student')` | Verified via `tests/integration.test.js` |
| **Overpayment Guard** | Backend balance verification | Verified via `tests/payments.test.js` |
| **Signature Validation** | HMAC-SHA256 timing-safe compare | Verified via `tests/payments.test.js` |
| **Idempotency** | MySQL UNIQUE constraint on `gateway_payment_id` | Verified via `tests/integration.test.js` |
| **Rate Limiting** | 15 attempts / 10 min window | Configured on auth routes |
| **Safe Error Messages** | Central error handler sanitizes 500s | Configured in `errorHandler.js` |
| **Environment Secrets** | `.env` excluded from version control | Included in `.gitignore` |
