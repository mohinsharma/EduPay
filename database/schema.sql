-- =====================================================================
-- EduPay 2.0 — Production-Ready Relational Database Schema
-- DBMS: MySQL 8.0+
-- Engine: InnoDB
-- Character Set: utf8mb4 / utf8mb4_unicode_ci
-- =====================================================================

CREATE DATABASE IF NOT EXISTS edupay CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE edupay;

-- Disable foreign key checks during schema rebuild
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS webhook_events;
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS receipts;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS payment_orders;
DROP TABLE IF EXISTS penalties;
DROP TABLE IF EXISTS scholarships;
DROP TABLE IF EXISTS student_fee_invoices;
DROP TABLE IF EXISTS fee_structures;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS courses;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. USERS TABLE (Core Authentication & Role Management)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(191) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('student', 'admin') NOT NULL DEFAULT 'student',
    full_name VARCHAR(120) NOT NULL,
    phone VARCHAR(30) NULL,
    avatar_url VARCHAR(255) NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_role (role),
    INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. COURSES / ACADEMIC PROGRAMS
CREATE TABLE courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    department VARCHAR(120) NOT NULL,
    duration_years TINYINT UNSIGNED NOT NULL DEFAULT 4,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. STUDENTS TABLE (Academic Profiles linked to User)
CREATE TABLE students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    student_code VARCHAR(50) NOT NULL UNIQUE, -- e.g. STU-2024-001
    roll_no VARCHAR(50) NOT NULL UNIQUE,      -- e.g. 2024CS108
    course_id INT NOT NULL,
    department VARCHAR(120) NOT NULL,
    current_semester VARCHAR(30) NOT NULL DEFAULT '1st Semester',
    academic_year VARCHAR(30) NOT NULL DEFAULT '2024 - 2025',
    status ENUM('Active', 'Suspended', 'Graduated') NOT NULL DEFAULT 'Active',
    admission_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_students_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_students_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE RESTRICT,
    INDEX idx_students_roll (roll_no),
    INDEX idx_students_dept (department)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. FEE STRUCTURES (Institutional Baseline Fees per Course & Semester)
CREATE TABLE fee_structures (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL,
    academic_year VARCHAR(30) NOT NULL,
    semester VARCHAR(30) NOT NULL,
    tuition_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    hostel_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    library_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    exam_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    technology_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    sports_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    other_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    total_standard_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    due_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_fee_structures_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE RESTRICT,
    UNIQUE KEY uq_course_sem (course_id, academic_year, semester)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. STUDENT FEE INVOICES (Authoritative Financial Balance per Student/Semester)
CREATE TABLE student_fee_invoices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_number VARCHAR(60) NOT NULL UNIQUE,
    student_id INT NOT NULL,
    fee_structure_id INT NOT NULL,
    academic_year VARCHAR(30) NOT NULL,
    semester VARCHAR(30) NOT NULL,
    -- Detailed component snapshots
    tuition_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    hostel_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    library_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    exam_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    technology_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    sports_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    other_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    gross_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    scholarship_discount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    penalty_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    net_payable DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    paid_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    status ENUM('Pending', 'Partial', 'Paid', 'Overdue') NOT NULL DEFAULT 'Pending',
    due_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_invoices_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_invoices_structure FOREIGN KEY (fee_structure_id) REFERENCES fee_structures(id) ON DELETE RESTRICT,
    CONSTRAINT chk_net_payable_positive CHECK (net_payable >= 0.00),
    CONSTRAINT chk_paid_positive CHECK (paid_amount >= 0.00),
    CONSTRAINT chk_paid_lte_net CHECK (paid_amount <= net_payable),
    INDEX idx_invoices_student_status (student_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. SCHOLARSHIPS & CONCESSIONS
CREATE TABLE scholarships (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    student_id INT NOT NULL,
    invoice_id INT NULL,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    gpa DECIMAL(4, 2) NULL,
    applied_amount DECIMAL(12, 2) NOT NULL,
    approved_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    status ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
    date_applied DATE NOT NULL,
    decision_date DATE NULL,
    reviewed_by_user_id INT NULL,
    remarks TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_scholarships_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_scholarships_invoice FOREIGN KEY (invoice_id) REFERENCES student_fee_invoices(id) ON DELETE SET NULL,
    CONSTRAINT fk_scholarships_admin FOREIGN KEY (reviewed_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_scholarships_student (student_id),
    INDEX idx_scholarships_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. PENALTIES & LATE FEES
CREATE TABLE penalties (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    student_id INT NOT NULL,
    invoice_id INT NOT NULL,
    reason VARCHAR(255) NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    status ENUM('Active', 'Waived', 'Paid') NOT NULL DEFAULT 'Active',
    imposed_by_user_id INT NULL,
    imposed_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_penalties_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_penalties_invoice FOREIGN KEY (invoice_id) REFERENCES student_fee_invoices(id) ON DELETE CASCADE,
    CONSTRAINT fk_penalties_admin FOREIGN KEY (imposed_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_penalties_student (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. PAYMENT ORDERS (Gateway Order Attempts)
CREATE TABLE payment_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(60) NOT NULL UNIQUE,
    invoice_id INT NOT NULL,
    student_id INT NOT NULL,
    amount_paise INT UNSIGNED NOT NULL, -- Integer paise for gateways
    amount_inr DECIMAL(12, 2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    gateway ENUM('razorpay', 'mock') NOT NULL DEFAULT 'razorpay',
    gateway_order_id VARCHAR(100) NOT NULL UNIQUE,
    status ENUM('created', 'attempted', 'paid', 'failed') NOT NULL DEFAULT 'created',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_invoice FOREIGN KEY (invoice_id) REFERENCES student_fee_invoices(id) ON DELETE CASCADE,
    CONSTRAINT fk_orders_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    INDEX idx_orders_gateway_order (gateway_order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. PAYMENTS (Authoritative Captured Transactions)
CREATE TABLE payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    payment_number VARCHAR(60) NOT NULL UNIQUE, -- e.g. TXN-984210
    invoice_id INT NOT NULL,
    student_id INT NOT NULL,
    order_id INT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    method VARCHAR(80) NOT NULL, -- UPI, Card, Net Banking
    gateway ENUM('razorpay', 'mock') NOT NULL DEFAULT 'razorpay',
    gateway_payment_id VARCHAR(100) NOT NULL UNIQUE, -- Razorpay Payment ID or Unique Gateway Ref
    gateway_order_id VARCHAR(100) NULL,
    gateway_signature VARCHAR(255) NULL,
    reference_number VARCHAR(120) NOT NULL UNIQUE, -- UPI ref, bank ref, or gateway ref
    category VARCHAR(120) NOT NULL DEFAULT 'Semester Fee',
    status ENUM('captured', 'refunded', 'failed') NOT NULL DEFAULT 'captured',
    captured_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payments_invoice FOREIGN KEY (invoice_id) REFERENCES student_fee_invoices(id) ON DELETE CASCADE,
    CONSTRAINT fk_payments_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES payment_orders(id) ON DELETE SET NULL,
    INDEX idx_payments_student (student_id),
    INDEX idx_payments_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. RECEIPTS (Official Generated Documents for Captured Payments)
CREATE TABLE receipts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    receipt_number VARCHAR(60) NOT NULL UNIQUE, -- e.g. REC-2024-984210
    payment_id INT NOT NULL UNIQUE,
    invoice_id INT NOT NULL,
    student_id INT NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    date_issued DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_receipts_payment FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE CASCADE,
    CONSTRAINT fk_receipts_invoice FOREIGN KEY (invoice_id) REFERENCES student_fee_invoices(id) ON DELETE CASCADE,
    CONSTRAINT fk_receipts_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    INDEX idx_receipts_student (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. NOTIFICATIONS
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NULL, -- NULL means broadcast to ALL students
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('info', 'success', 'warning', 'danger') NOT NULL DEFAULT 'info',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notif_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    INDEX idx_notif_student_read (student_id, is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. PAYMENT QR CODES (Multi-purpose QR Payment & Tracking)
CREATE TABLE payment_qr_codes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    qr_code_id VARCHAR(100) NOT NULL UNIQUE,
    student_id INT NULL,
    invoice_id INT NULL,
    qr_type ENUM('razorpay_qr', 'payment_link', 'general_utility') NOT NULL DEFAULT 'payment_link',
    payable_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    purpose VARCHAR(200) NOT NULL,
    payment_url TEXT NULL,
    qr_image_data LONGTEXT NULL,
    status ENUM('active', 'paid', 'expired', 'closed') NOT NULL DEFAULT 'active',
    expires_at DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_qr_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    CONSTRAINT fk_qr_invoice FOREIGN KEY (invoice_id) REFERENCES student_fee_invoices(id) ON DELETE CASCADE,
    INDEX idx_qr_code_id (qr_code_id),
    INDEX idx_qr_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. AUDIT LOGS (Append-only Administrative & Financial Audit Trail)
CREATE TABLE audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    actor_user_id INT NULL,
    actor_email VARCHAR(191) NULL,
    actor_role VARCHAR(50) NOT NULL,
    action VARCHAR(100) NOT NULL, -- e.g. PAYMENT_VERIFIED, FEE_UPDATED, SCHOLARSHIP_APPROVED
    entity VARCHAR(80) NOT NULL,  -- e.g. student_fee_invoices, scholarships, payments
    entity_id VARCHAR(80) NOT NULL,
    before_state JSON NULL,
    after_state JSON NULL,
    ip_address VARCHAR(45) NULL,
    user_agent VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_actor FOREIGN KEY (actor_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_audit_action (action),
    INDEX idx_audit_entity (entity, entity_id),
    INDEX idx_audit_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. WEBHOOK EVENTS (Idempotent Webhook Processing Log)
CREATE TABLE webhook_events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    gateway VARCHAR(50) NOT NULL,
    event_id VARCHAR(120) NOT NULL UNIQUE,
    event_type VARCHAR(100) NOT NULL,
    payload JSON NOT NULL,
    signature VARCHAR(255) NULL,
    status ENUM('processed', 'ignored', 'failed') NOT NULL DEFAULT 'processed',
    error_message TEXT NULL,
    processed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- DATABASE VIEWS
-- =====================================================================

-- View for Student Outstanding Ledger
CREATE OR REPLACE VIEW v_student_fee_summary AS
SELECT 
    s.id AS student_id,
    s.student_code,
    s.roll_no,
    u.full_name AS student_name,
    u.email,
    s.department,
    s.current_semester,
    inv.id AS invoice_id,
    inv.invoice_number,
    inv.gross_amount,
    inv.scholarship_discount,
    inv.penalty_amount,
    inv.net_payable,
    inv.paid_amount,
    (inv.net_payable - inv.paid_amount) AS outstanding_balance,
    inv.status AS payment_status,
    inv.due_date
FROM students s
JOIN users u ON s.user_id = u.id
LEFT JOIN student_fee_invoices inv ON s.id = inv.student_id;

-- View for Admin Departmental Collection Aggregates
CREATE OR REPLACE VIEW v_department_collection_stats AS
SELECT 
    s.department,
    COUNT(DISTINCT s.id) AS enrolled_students,
    COALESCE(SUM(inv.net_payable), 0.00) AS total_assessed,
    COALESCE(SUM(inv.paid_amount), 0.00) AS total_collected,
    COALESCE(SUM(inv.net_payable - inv.paid_amount), 0.00) AS total_outstanding,
    CASE 
        WHEN SUM(inv.net_payable) > 0 
        THEN ROUND((SUM(inv.paid_amount) / SUM(inv.net_payable)) * 100, 2)
        ELSE 0.00
    END AS collection_rate_pct
FROM students s
LEFT JOIN student_fee_invoices inv ON s.id = inv.student_id
GROUP BY s.department;

-- View: student_fees (Alias view for student_fee_invoices)
CREATE OR REPLACE VIEW student_fees AS 
SELECT * FROM student_fee_invoices;
