-- =====================================================================
-- EduPay 2.0 — Analytical & Reporting Queries
-- Demonstrating DBMS Relational Integrity, JOINs, Aggregates, Subqueries,
-- and Window Functions.
-- =====================================================================

USE edupay;

-- 1. INSTITUTIONAL COLLECTION & OUTSTANDING SUMMARY (Aggregate Functions)
SELECT 
    COUNT(DISTINCT s.id) AS total_enrolled_students,
    COALESCE(SUM(inv.gross_amount), 0.00) AS total_gross_billed,
    COALESCE(SUM(inv.scholarship_discount), 0.00) AS total_scholarships_awarded,
    COALESCE(SUM(inv.penalty_amount), 0.00) AS total_penalties_levied,
    COALESCE(SUM(inv.net_payable), 0.00) AS total_net_receivables,
    COALESCE(SUM(inv.paid_amount), 0.00) AS total_revenue_collected,
    COALESCE(SUM(inv.net_payable - inv.paid_amount), 0.00) AS total_pending_balance,
    ROUND((SUM(inv.paid_amount) / SUM(inv.net_payable)) * 100, 2) AS institutional_collection_rate_pct
FROM students s
LEFT JOIN student_fee_invoices inv ON s.id = inv.student_id;

-- 2. DEPARTMENTAL FEE CLEARANCE REPORT (JOIN, GROUP BY, HAVING)
SELECT 
    s.department,
    c.name AS degree_program,
    COUNT(DISTINCT s.id) AS student_count,
    SUM(inv.net_payable) AS total_assessed,
    SUM(inv.paid_amount) AS total_collected,
    SUM(inv.net_payable - inv.paid_amount) AS outstanding_amount,
    ROUND((SUM(inv.paid_amount) / SUM(inv.net_payable)) * 100, 1) AS clearance_pct
FROM students s
JOIN courses c ON s.course_id = c.id
JOIN student_fee_invoices inv ON s.id = inv.student_id
GROUP BY s.department, c.name
HAVING student_count > 0
ORDER BY clearance_pct DESC;

-- 3. OVERDUE STUDENTS AGING REPORT (Conditional Subqueries & Date Arithmetic)
SELECT 
    s.student_code,
    s.roll_no,
    u.full_name AS student_name,
    u.email,
    u.phone,
    s.department,
    inv.semester,
    (inv.net_payable - inv.paid_amount) AS overdue_balance,
    inv.due_date,
    DATEDIFF(CURRENT_DATE(), inv.due_date) AS days_overdue
FROM students s
JOIN users u ON s.user_id = u.id
JOIN student_fee_invoices inv ON s.id = inv.student_id
WHERE inv.paid_amount < inv.net_payable
  AND inv.due_date < CURRENT_DATE()
ORDER BY days_overdue DESC;

-- 4. PAYMENT METHOD BREAKDOWN (Aggregate & Proportions)
SELECT 
    CASE 
        WHEN p.method LIKE 'UPI%' THEN 'Unified Payments Interface (UPI)'
        WHEN p.method LIKE '%Card%' THEN 'Debit / Credit Card'
        WHEN p.method LIKE 'Net Banking%' THEN 'Net Banking'
        ELSE 'Other Electronic Transfer'
    END AS payment_channel,
    COUNT(p.id) AS transaction_count,
    SUM(p.amount) AS total_volume_inr,
    ROUND(AVG(p.amount), 2) AS average_ticket_size_inr
FROM payments p
WHERE p.status = 'captured'
GROUP BY payment_channel
ORDER BY total_volume_inr DESC;

-- 5. SCHOLARSHIP DISBURSEMENT IMPACT BY CATEGORY
SELECT 
    sch.category,
    COUNT(sch.id) AS total_applications,
    SUM(CASE WHEN sch.status = 'Approved' THEN 1 ELSE 0 END) AS approved_count,
    SUM(CASE WHEN sch.status = 'Pending' THEN 1 ELSE 0 END) AS pending_count,
    SUM(sch.applied_amount) AS total_applied_amount,
    SUM(sch.approved_amount) AS total_disbursed_amount
FROM scholarships sch
GROUP BY sch.category
ORDER BY total_disbursed_amount DESC;

-- 6. AUDIT TRAIL RECENT ACTIVITY
SELECT 
    a.id,
    a.created_at,
    a.actor_email,
    a.actor_role,
    a.action,
    a.entity,
    a.entity_id,
    a.after_state
FROM audit_logs a
ORDER BY a.created_at DESC
LIMIT 20;
