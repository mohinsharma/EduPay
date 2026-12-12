-- =====================================================================
-- EduPay 2.0 — Realistic Demonstration Seed Data
-- Passwords:
--   student123: $2b$10$gX8kpdmMhY8vZoRKDKEIx.792p/z8KvSdNLVpeFduQg6uCB6kEEs6
--   admin123:   $2b$10$CtaXvfOuEh.8lgw89UVoKO/AQe0mkOTpw2vX5YftDNg0qe8zj7RBW
-- =====================================================================

USE edupay;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE webhook_events;
TRUNCATE TABLE audit_logs;
TRUNCATE TABLE notifications;
TRUNCATE TABLE receipts;
TRUNCATE TABLE payments;
TRUNCATE TABLE payment_orders;
TRUNCATE TABLE penalties;
TRUNCATE TABLE scholarships;
TRUNCATE TABLE student_fee_invoices;
TRUNCATE TABLE fee_structures;
TRUNCATE TABLE students;
TRUNCATE TABLE courses;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. COURSES
INSERT INTO courses (id, code, name, department, duration_years) VALUES
(1, 'BTECH-CSE', 'B.Tech in Computer Science & Engineering', 'Computer Science & Engineering', 4),
(2, 'BTECH-ECE', 'B.Tech in Electronics & Communication', 'Electronics & Communication', 4),
(3, 'BTECH-MECH', 'B.Tech in Mechanical Engineering', 'Mechanical Engineering', 4),
(4, 'BTECH-IT', 'B.Tech in Information Technology', 'Information Technology', 4),
(5, 'BTECH-CIVIL', 'B.Tech in Civil Engineering', 'Civil Engineering', 4);

-- 2. USERS (Admin + 5 Students)
INSERT INTO users (id, email, password_hash, role, full_name, phone, avatar_url) VALUES
(1, 'admin@edupay.edu', '$2b$10$CtaXvfOuEh.8lgw89UVoKO/AQe0mkOTpw2vX5YftDNg0qe8zj7RBW', 'admin', 'Dr. Arthur Sterling', '+91 98000 11223', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'),
(2, 'alex.student@edupay.edu', '$2b$10$gX8kpdmMhY8vZoRKDKEIx.792p/z8KvSdNLVpeFduQg6uCB6kEEs6', 'student', 'Alex Vance', '+91 98765 43210', 'assets/images/student_female_2.jpg'),
(3, 'priya.s@edupay.edu', '$2b$10$gX8kpdmMhY8vZoRKDKEIx.792p/z8KvSdNLVpeFduQg6uCB6kEEs6', 'student', 'Priya Sharma', '+91 98111 22334', 'assets/images/student_female_1.jpg'),
(4, 'rohan.m@edupay.edu', '$2b$10$gX8kpdmMhY8vZoRKDKEIx.792p/z8KvSdNLVpeFduQg6uCB6kEEs6', 'student', 'Rohan Mehta', '+91 97222 33445', 'assets/images/student_male_1.jpg'),
(5, 'ananya.i@edupay.edu', '$2b$10$gX8kpdmMhY8vZoRKDKEIx.792p/z8KvSdNLVpeFduQg6uCB6kEEs6', 'student', 'Ananya Iyer', '+91 99333 44556', 'assets/images/student_female_1.jpg'),
(6, 'devraj.p@edupay.edu', '$2b$10$gX8kpdmMhY8vZoRKDKEIx.792p/z8KvSdNLVpeFduQg6uCB6kEEs6', 'student', 'Devraj Patel', '+91 96444 55667', 'assets/images/student_male_2.jpg');

-- 3. STUDENTS
INSERT INTO students (id, user_id, student_code, roll_no, course_id, department, current_semester, academic_year, admission_date, status) VALUES
(1, 2, 'STU-2024-001', '2024CS108', 1, 'Computer Science & Engineering', '6th Semester', '2024 - 2025', '2022-08-01', 'Active'),
(2, 3, 'STU-2024-002', '2024EC142', 2, 'Electronics & Communication', '6th Semester', '2024 - 2025', '2022-08-01', 'Active'),
(3, 4, 'STU-2024-003', '2024ME089', 3, 'Mechanical Engineering', '4th Semester', '2024 - 2025', '2023-08-01', 'Active'),
(4, 5, 'STU-2024-004', '2024IT055', 4, 'Information Technology', '8th Semester', '2024 - 2025', '2021-08-01', 'Active'),
(5, 6, 'STU-2024-005', '2024CV031', 5, 'Civil Engineering', '4th Semester', '2024 - 2025', '2023-08-01', 'Active');

-- 4. FEE STRUCTURES
INSERT INTO fee_structures (id, course_id, academic_year, semester, tuition_fee, hostel_fee, library_fee, exam_fee, technology_fee, sports_fee, other_fee, total_standard_fee, due_date) VALUES
(1, 1, '2024 - 2025', '6th Semester', 65000.00, 25000.00, 3500.00, 2500.00, 4000.00, 1500.00, 0.00, 101500.00, '2026-10-15'),
(2, 2, '2024 - 2025', '6th Semester', 65000.00, 0.00, 3500.00, 2500.00, 4000.00, 1500.00, 0.00, 76500.00, '2026-10-15'),
(3, 3, '2024 - 2025', '4th Semester', 60000.00, 25000.00, 3000.00, 2500.00, 3500.00, 1500.00, 0.00, 95500.00, '2026-09-30'),
(4, 4, '2024 - 2025', '8th Semester', 65000.00, 0.00, 3500.00, 2500.00, 4000.00, 1500.00, 0.00, 76500.00, '2026-10-15'),
(5, 5, '2024 - 2025', '4th Semester', 58000.00, 25000.00, 3000.00, 2500.00, 3000.00, 1500.00, 0.00, 93000.00, '2026-09-25');

-- 5. STUDENT FEE INVOICES
-- Alex Vance: Gross 101,500 - Sch 15,000 + Pen 500 = 87,000 net. Paid 62,000. Bal 25,000.
-- Priya Sharma: Gross 76,500 - Sch 25,000 = 51,500 net. Paid 51,500. Bal 0 (Paid).
-- Rohan Mehta: Gross 95,500 + Pen 1,000 = 96,500 net. Paid 40,000. Bal 56,500 (Overdue).
-- Ananya Iyer: Gross 76,500 - Sch 30,000 = 46,500 net. Paid 46,500. Bal 0 (Paid).
-- Devraj Patel: Gross 93,000 net. Paid 20,000. Bal 73,000 (Overdue).
INSERT INTO student_fee_invoices (id, invoice_number, student_id, fee_structure_id, academic_year, semester, tuition_fee, hostel_fee, library_fee, exam_fee, technology_fee, sports_fee, other_fee, gross_amount, scholarship_discount, penalty_amount, net_payable, paid_amount, status, due_date) VALUES
(1, 'INV-2024-001-SEM6', 1, 1, '2024 - 2025', '6th Semester', 65000.00, 25000.00, 3500.00, 2500.00, 4000.00, 1500.00, 0.00, 101500.00, 15000.00, 500.00, 87000.00, 62000.00, 'Partial', '2026-10-15'),
(2, 'INV-2024-002-SEM6', 2, 2, '2024 - 2025', '6th Semester', 65000.00, 0.00, 3500.00, 2500.00, 4000.00, 1500.00, 0.00, 76500.00, 25000.00, 0.00, 51500.00, 51500.00, 'Paid', '2026-10-15'),
(3, 'INV-2024-003-SEM4', 3, 3, '2024 - 2025', '4th Semester', 60000.00, 25000.00, 3000.00, 2500.00, 3500.00, 1500.00, 0.00, 95500.00, 0.00, 1000.00, 96500.00, 40000.00, 'Overdue', '2026-09-30'),
(4, 'INV-2024-004-SEM8', 4, 4, '2024 - 2025', '8th Semester', 65000.00, 0.00, 3500.00, 2500.00, 4000.00, 1500.00, 0.00, 76500.00, 30000.00, 0.00, 46500.00, 46500.00, 'Paid', '2026-10-15'),
(5, 'INV-2024-005-SEM4', 5, 5, '2024 - 2025', '4th Semester', 58000.00, 25000.00, 3000.00, 2500.00, 3000.00, 1500.00, 0.00, 93000.00, 0.00, 0.00, 93000.00, 20000.00, 'Overdue', '2026-09-25');

-- 6. SCHOLARSHIPS
INSERT INTO scholarships (id, code, student_id, invoice_id, name, category, gpa, applied_amount, approved_amount, status, date_applied, decision_date, reviewed_by_user_id, remarks) VALUES
(1, 'SCH-101', 1, 1, 'Dean’s Merit Fellowship', 'Academic Excellence', 9.42, 20000.00, 15000.00, 'Approved', '2026-07-20', '2026-08-01', 1, 'Top 3 percentile in department.'),
(2, 'SCH-102', 2, 2, 'Women in STEM National Grant', 'Diversity & Merit', 9.65, 25000.00, 25000.00, 'Approved', '2026-07-22', '2026-08-02', 1, 'Full grant approved by council.'),
(3, 'SCH-103', 3, 3, 'Athletics & Sports Concession', 'Sports', 8.10, 15000.00, 0.00, 'Pending', '2026-08-28', NULL, NULL, 'State level cricket certificate under verification.'),
(4, 'SCH-104', 4, 4, 'Future Innovators Scholarship', 'Innovation / Research', 9.80, 30000.00, 30000.00, 'Approved', '2026-07-15', '2026-07-29', 1, 'Patented AI project grant.');

-- 7. PENALTIES
INSERT INTO penalties (id, code, student_id, invoice_id, reason, amount, status, imposed_by_user_id, imposed_date) VALUES
(1, 'PEN-001', 1, 1, 'Late return of specialized robotics lab hardware kit', 500.00, 'Active', 1, '2026-08-15'),
(2, 'PEN-002', 3, 3, 'Delayed installment surcharge (15 days overdue)', 1000.00, 'Active', 1, '2026-08-20');

-- 8. PAYMENTS
INSERT INTO payments (id, payment_number, invoice_id, student_id, order_id, amount, currency, method, gateway, gateway_payment_id, gateway_order_id, gateway_signature, reference_number, category, status, captured_at) VALUES
(1, 'TXN-984210', 1, 1, NULL, 40000.00, 'INR', 'UPI (Google Pay)', 'razorpay', 'pay_mock_984210', 'order_mock_001', 'sig_mock_984210', 'UPI/283918239102', 'Semester Tuition Fee', 'captured', '2026-08-10 11:24:00'),
(2, 'TXN-984211', 1, 1, NULL, 22000.00, 'INR', 'Credit Card (Visa **4242)', 'razorpay', 'pay_mock_984211', 'order_mock_002', 'sig_mock_984211', 'PAY/9920192831', 'Hostel & Mess Installment', 'captured', '2026-08-25 15:45:00'),
(3, 'TXN-872314', 2, 2, NULL, 51500.00, 'INR', 'Net Banking (HDFC)', 'razorpay', 'pay_mock_872314', 'order_mock_003', 'sig_mock_872314', 'NB/8472910384', 'Full Term Tuition Clearance', 'captured', '2026-08-12 10:15:00'),
(4, 'TXN-761209', 3, 3, NULL, 40000.00, 'INR', 'UPI (PhonePe)', 'razorpay', 'pay_mock_761209', 'order_mock_004', 'sig_mock_761209', 'UPI/654123987012', 'Tuition Advance', 'captured', '2026-08-18 14:10:00'),
(5, 'TXN-650198', 4, 4, NULL, 46500.00, 'INR', 'Debit Card (Mastercard **8812)', 'razorpay', 'pay_mock_650198', 'order_mock_005', 'sig_mock_650198', 'DC/7723910291', 'Final Year Tuition & Exam', 'captured', '2026-08-05 09:30:00'),
(6, 'TXN-549087', 5, 5, NULL, 20000.00, 'INR', 'UPI (Paytm)', 'razorpay', 'pay_mock_549087', 'order_mock_006', 'sig_mock_549087', 'UPI/120938475612', 'Hostel Booking Deposit', 'captured', '2026-08-20 16:50:00');

-- 9. RECEIPTS (Linked directly to verified payments)
INSERT INTO receipts (id, receipt_number, payment_id, invoice_id, student_id, amount, date_issued) VALUES
(1, 'REC-984210', 1, 1, 1, 40000.00, '2026-08-10 11:25:00'),
(2, 'REC-984211', 2, 1, 1, 22000.00, '2026-08-25 15:46:00'),
(3, 'REC-872314', 3, 2, 2, 51500.00, '2026-08-12 10:16:00'),
(4, 'REC-761209', 4, 3, 3, 40000.00, '2026-08-18 14:11:00'),
(5, 'REC-650198', 5, 4, 4, 46500.00, '2026-08-05 09:31:00'),
(6, 'REC-549087', 6, 5, 5, 20000.00, '2026-08-20 16:51:00');

-- 10. NOTIFICATIONS
INSERT INTO notifications (id, student_id, title, message, type, is_read, created_at) VALUES
(1, 1, 'Tuition Payment Confirmed', '₹22,000 payment via Card **4242 was processed successfully. Receipt #REC-984211 is available.', 'success', 0, '2026-08-25 15:46:00'),
(2, 1, 'Upcoming Fee Deadline Reminder', 'Remaining balance of ₹25,000 for the 6th Semester is due on October 15, 2026.', 'warning', 0, '2026-09-01 10:00:00'),
(3, 1, 'Scholarship Disbursed', 'Dean’s Merit Fellowship of ₹15,000 has been credited to your academic balance.', 'info', 1, '2026-08-01 12:00:00'),
(4, NULL, 'Digital Receipts Portal Upgraded', 'Students can now download signed GST and college revenue receipts in PDF format.', 'info', 1, '2026-08-01 09:00:00');

-- 11. INITIAL AUDIT LOGS
INSERT INTO audit_logs (actor_user_id, actor_email, actor_role, action, entity, entity_id, before_state, after_state) VALUES
(1, 'admin@edupay.edu', 'admin', 'SYSTEM_INITIALIZATION', 'database', 'edupay', NULL, JSON_OBJECT('version', '2.0.0', 'status', 'seeded')),
(1, 'admin@edupay.edu', 'admin', 'SCHOLARSHIP_APPROVED', 'scholarships', '1', JSON_OBJECT('status', 'Pending'), JSON_OBJECT('status', 'Approved', 'approved_amount', 15000));
