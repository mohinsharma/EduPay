# EduPay 2.0 — Relational Database Architecture

## 1. Overview & DBMS Specifications

- **Database Engine**: MySQL 8.0 Community Server
- **Storage Engine**: InnoDB (ACID-compliant, foreign key support, row-level locking)
- **Character Set**: `utf8mb4`
- **Collation**: `utf8mb4_unicode_ci`
- **Default Database**: `edupay`

---

## 2. Relational Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    users ||--o| students : "user_id"
    courses ||--o{ students : "course_id"
    courses ||--o{ fee_structures : "course_id"
    students ||--o{ student_fee_invoices : "student_id"
    fee_structures ||--o{ student_fee_invoices : "fee_structure_id"
    students ||--o{ scholarships : "student_id"
    student_fee_invoices ||--o{ scholarships : "invoice_id"
    students ||--o{ penalties : "student_id"
    student_fee_invoices ||--o{ penalties : "invoice_id"
    student_fee_invoices ||--o{ payment_orders : "invoice_id"
    students ||--o{ payment_orders : "student_id"
    payment_orders ||--o| payments : "order_id"
    student_fee_invoices ||--o{ payments : "invoice_id"
    students ||--o{ payments : "student_id"
    payments ||--|| receipts : "payment_id"
    student_fee_invoices ||--o{ receipts : "invoice_id"
    students ||--o{ receipts : "student_id"
    students ||--o{ notifications : "student_id"
    users ||--o{ audit_logs : "actor_user_id"
```

---

## 3. Data Dictionary

### 3.1 `users`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Unique user account ID |
| `email` | VARCHAR(191) | NOT NULL, UNIQUE | University or login email address |
| `password_hash` | VARCHAR(255) | NOT NULL | Salted bcrypt password hash |
| `role` | ENUM | NOT NULL, DEFAULT 'student' | Role: `student` or `admin` |
| `full_name` | VARCHAR(120) | NOT NULL | User's full display name |
| `phone` | VARCHAR(30) | NULL | Contact mobile number |
| `avatar_url` | VARCHAR(255) | NULL | Profile image path or URL |
| `is_active` | BOOLEAN | NOT NULL, DEFAULT TRUE | Account state |
| `last_login_at` | DATETIME | NULL | Timestamp of previous authenticated session |

### 3.2 `courses`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Course identifier |
| `code` | VARCHAR(30) | NOT NULL, UNIQUE | e.g. `BTECH-CSE` |
| `name` | VARCHAR(150) | NOT NULL | Full degree name |
| `department` | VARCHAR(120) | NOT NULL | Academic department |
| `duration_years` | TINYINT UNSIGNED | NOT NULL, DEFAULT 4 | Program duration |

### 3.3 `students`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Student primary ID |
| `user_id` | INT | NOT NULL, UNIQUE, FK -> `users(id)` | Authentication user reference |
| `student_code` | VARCHAR(50) | NOT NULL, UNIQUE | e.g. `STU-2024-001` |
| `roll_no` | VARCHAR(50) | NOT NULL, UNIQUE | e.g. `2024CS108` |
| `course_id` | INT | NOT NULL, FK -> `courses(id)` | Enrolled academic program |
| `department` | VARCHAR(120) | NOT NULL | Department name |
| `current_semester` | VARCHAR(30) | NOT NULL | Current enrolled term |
| `academic_year` | VARCHAR(30) | NOT NULL | e.g. `2024 - 2025` |
| `status` | ENUM | DEFAULT 'Active' | `Active`, `Suspended`, `Graduated` |

### 3.4 `fee_structures`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Structure ID |
| `course_id` | INT | NOT NULL, FK -> `courses(id)` | Associated course |
| `academic_year` | VARCHAR(30) | NOT NULL | Academic year |
| `semester` | VARCHAR(30) | NOT NULL | Semester label |
| `tuition_fee` | DECIMAL(12,2) | NOT NULL, DEFAULT 0.00 | Tuition component |
| `hostel_fee` | DECIMAL(12,2) | NOT NULL, DEFAULT 0.00 | Accommodation fee |
| `library_fee` | DECIMAL(12,2) | NOT NULL, DEFAULT 0.00 | Library fee |
| `exam_fee` | DECIMAL(12,2) | NOT NULL, DEFAULT 0.00 | Examination fee |
| `technology_fee` | DECIMAL(12,2) | NOT NULL, DEFAULT 0.00 | Tech & lab fee |
| `sports_fee` | DECIMAL(12,2) | NOT NULL, DEFAULT 0.00 | Sports & amenities fee |
| `total_standard_fee`| DECIMAL(12,2) | NOT NULL | Sum of standard fees |
| `due_date` | DATE | NOT NULL | Deadline for payment |

### 3.5 `student_fee_invoices`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Invoice primary key |
| `invoice_number` | VARCHAR(60) | NOT NULL, UNIQUE | Human-readable invoice number |
| `student_id` | INT | NOT NULL, FK -> `students(id)` | Associated student |
| `gross_amount` | DECIMAL(12,2) | NOT NULL | Sum of unadjusted fee items |
| `scholarship_discount`| DECIMAL(12,2)| NOT NULL, DEFAULT 0.00 | Approved scholarship discount |
| `penalty_amount` | DECIMAL(12,2) | NOT NULL, DEFAULT 0.00 | Active penalty surcharge |
| `net_payable` | DECIMAL(12,2) | NOT NULL, CHECK >= 0 | `gross + penalty - scholarship` |
| `paid_amount` | DECIMAL(12,2) | NOT NULL, CHECK <= net | Cumulative verified payments |
| `status` | ENUM | DEFAULT 'Pending' | `Pending`, `Partial`, `Paid`, `Overdue` |
| `due_date` | DATE | NOT NULL | Statutory due date |

### 3.6 `payments`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | INT | PK, AUTO_INCREMENT | Payment ID |
| `payment_number` | VARCHAR(60) | NOT NULL, UNIQUE | Public transaction number (TXN-*) |
| `invoice_id` | INT | NOT NULL, FK -> `student_fee_invoices(id)` | Invoice credited |
| `student_id` | INT | NOT NULL, FK -> `students(id)` | Student making payment |
| `order_id` | INT | NULL, FK -> `payment_orders(id)` | Gateway order link |
| `amount` | DECIMAL(12,2) | NOT NULL | Verified amount in INR |
| `currency` | VARCHAR(10) | NOT NULL, DEFAULT 'INR' | Currency code |
| `method` | VARCHAR(80) | NOT NULL | Payment instrument |
| `gateway` | ENUM | DEFAULT 'razorpay' | `razorpay` or `mock` |
| `gateway_payment_id`| VARCHAR(100)| NOT NULL, UNIQUE | Razorpay payment identifier |
| `reference_number` | VARCHAR(120) | NOT NULL, UNIQUE | Bank/UPI reference number |
| `status` | ENUM | DEFAULT 'captured' | Transaction state |
| `captured_at` | DATETIME | NOT NULL | Settlement timestamp |

---

## 4. Integrity Rules & Consistency Strategy

1. **Precision & Scale**: All monetary values are defined as `DECIMAL(12,2)` preventing any binary floating-point round-off errors.
2. **Formula Integrity**:
   $$\text{net\_payable} = \text{gross\_amount} + \text{penalty\_amount} - \text{scholarship\_discount}$$
   $$\text{outstanding\_balance} = \text{net\_payable} - \text{paid\_amount}$$
3. **Database Checks**:
   - `chk_net_payable_positive`: Ensures `net_payable >= 0.00`.
   - `chk_paid_positive`: Ensures `paid_amount >= 0.00`.
   - `chk_paid_lte_net`: Enforces that `paid_amount <= net_payable`, preventing overpayment at the database layer.
4. **Concurrency & Atomicity**: Payment processing uses InnoDB row-level locking (`SELECT ... FOR UPDATE`) within `START TRANSACTION ... COMMIT` blocks to prevent race conditions during concurrent payment attempts.
5. **Idempotent Webhooks**: All external event IDs are logged in `webhook_events(event_id)` with a UNIQUE constraint, guaranteeing that duplicate webhook deliveries are rejected.
