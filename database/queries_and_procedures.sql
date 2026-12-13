-- =====================================================================
-- EduPay 2.0 — SQL Queries, Views, Indexes, Procedures & Triggers
-- NOTE: Non-destructive database reference & demo script.
--       Does NOT alter live EduPay functionality or data.
--       (DML demos use ROLLBACK; DDL demos use a temporary table.)
-- =====================================================================

-- Switch to your database (use 'edupay' locally or 'railway' on Railway)
USE edupay;

-- =====================================================================
-- 1. DDL: CREATE, ALTER, DROP (on a safe demo table)
-- =====================================================================
CREATE TABLE IF NOT EXISTS demo_library_clearance (
    clearance_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id   INT NOT NULL,
    books_due    INT DEFAULT 0,
    status       VARCHAR(20) DEFAULT 'Cleared'
);

ALTER TABLE demo_library_clearance
    ADD COLUMN remarks VARCHAR(120) DEFAULT NULL;

DROP TABLE IF EXISTS demo_library_clearance;

-- =====================================================================
-- 2. DML: INSERT, UPDATE, DELETE (wrapped in ROLLBACK — zero side effects)
-- =====================================================================
START TRANSACTION;
    INSERT INTO penalties (code, student_id, invoice_id, reason, amount, status, imposed_by_user_id, imposed_date)
    VALUES ('PEN-DEMO', 1, 1, 'Syllabus DML demo fine', 100.00, 'Active', 1, CURRENT_DATE());

    UPDATE penalties
    SET amount = 150.00, reason = 'Updated DML demo fine'
    WHERE code = 'PEN-DEMO';

    DELETE FROM penalties
    WHERE code = 'PEN-DEMO';
ROLLBACK;

-- =====================================================================
-- 3. DQL: SELECT, WHERE, ORDER BY + Relational Algebra Equivalents
--    Selection (σ): WHERE | Projection (π): column list
-- =====================================================================
SELECT s.roll_no, u.full_name, s.department, inv.net_payable, inv.paid_amount
FROM students s
JOIN users u ON s.user_id = u.id
JOIN student_fee_invoices inv ON s.id = inv.student_id
WHERE inv.paid_amount < inv.net_payable
ORDER BY (inv.net_payable - inv.paid_amount) DESC;

-- =====================================================================
-- 4. Aggregate Functions, GROUP BY, HAVING
-- =====================================================================
SELECT
    s.department,
    COUNT(DISTINCT s.id)                   AS total_students,
    SUM(inv.net_payable)                   AS total_billed,
    AVG(inv.net_payable)                   AS avg_fee,
    MIN(inv.paid_amount)                   AS min_paid,
    MAX(inv.paid_amount)                   AS max_paid,
    SUM(inv.net_payable - inv.paid_amount) AS pending_total
FROM students s
JOIN student_fee_invoices inv ON s.id = inv.student_id
GROUP BY s.department
HAVING pending_total >= 0
ORDER BY pending_total DESC;

-- =====================================================================
-- 5. Joins: INNER, LEFT, RIGHT, FULL OUTER (emulated via UNION in MySQL)
-- =====================================================================
-- 5a. INNER JOIN
SELECT s.roll_no, u.full_name, sch.name AS scholarship_name, sch.status
FROM students s
INNER JOIN users u ON s.user_id = u.id
INNER JOIN scholarships sch ON s.id = sch.student_id;

-- 5b. LEFT JOIN (all students, even without penalties)
SELECT s.roll_no, u.full_name, p.code AS penalty_code, p.amount
FROM students s
JOIN users u ON s.user_id = u.id
LEFT JOIN penalties p ON s.id = p.student_id;

-- 5c. RIGHT JOIN
SELECT s.roll_no, c.code AS course_code, c.name AS course_name
FROM students s
RIGHT JOIN courses c ON s.course_id = c.id;

-- 5d. FULL OUTER JOIN (MySQL emulation: LEFT JOIN UNION RIGHT JOIN)
SELECT s.roll_no, sch.name AS scholarship_name
FROM students s
LEFT JOIN scholarships sch ON s.id = sch.student_id
UNION
SELECT s.roll_no, sch.name AS scholarship_name
FROM students s
RIGHT JOIN scholarships sch ON s.id = sch.student_id;

-- =====================================================================
-- 6. Nested Queries / Subqueries
-- =====================================================================
-- Students whose net fee is above the average invoice amount
SELECT s.roll_no, u.full_name, inv.net_payable
FROM students s
JOIN users u ON s.user_id = u.id
JOIN student_fee_invoices inv ON s.id = inv.student_id
WHERE inv.net_payable > (
    SELECT AVG(net_payable) FROM student_fee_invoices
);

-- =====================================================================
-- 7. Set Operations: UNION, INTERSECT, EXCEPT (MySQL 8.0.31+)
-- =====================================================================
-- Students who have a scholarship OR a penalty
SELECT student_id FROM scholarships
UNION
SELECT student_id FROM penalties;

-- Students who have BOTH a scholarship AND a penalty
SELECT student_id FROM scholarships
INTERSECT
SELECT student_id FROM penalties;

-- Students who have a scholarship BUT NO penalty
SELECT student_id FROM scholarships
EXCEPT
SELECT student_id FROM penalties;

-- =====================================================================
-- 8. DCL: GRANT and REVOKE (Reference examples — run only as root/DBA)
-- =====================================================================
-- CREATE USER 'edupay_auditor'@'localhost' IDENTIFIED BY 'StrongPass@123';
-- GRANT SELECT ON edupay.v_student_fee_summary TO 'edupay_auditor'@'localhost';
-- GRANT SELECT ON edupay.payments TO 'edupay_auditor'@'localhost';
-- REVOKE SELECT ON edupay.payments FROM 'edupay_auditor'@'localhost';
-- DROP USER 'edupay_auditor'@'localhost';

-- =====================================================================
-- 9. Views: Create, Query, Update Metadata, Drop (demo view)
-- =====================================================================
CREATE OR REPLACE VIEW v_demo_pending_dues AS
SELECT
    s.roll_no,
    u.full_name AS student_name,
    s.department,
    (inv.net_payable - inv.paid_amount) AS pending_balance,
    inv.due_date
FROM students s
JOIN users u ON s.user_id = u.id
JOIN student_fee_invoices inv ON s.id = inv.student_id
WHERE inv.paid_amount < inv.net_payable;

SELECT * FROM v_demo_pending_dues ORDER BY pending_balance DESC;

-- DROP VIEW IF EXISTS v_demo_pending_dues;

-- =====================================================================
-- 10. Indexing Concepts (Primary, Secondary, Composite / B-Tree)
--     Note: InnoDB stores PRIMARY KEY as a Clustered B+Tree index.
-- =====================================================================
SHOW INDEX FROM payments;
SHOW INDEX FROM student_fee_invoices;
-- Secondary / Composite index example (already modeled in schema.sql):
-- CREATE INDEX idx_demo_payments_student_date ON payments (student_id, captured_at);

-- =====================================================================
-- 11. Stored Program: Function, Procedure (IN/OUT, Variables, Control Flow),
--     Cursor + Error Handling, and Trigger
-- =====================================================================
DELIMITER $$

-- 11a. Stored Function: Returns pending fee balance for a student
DROP FUNCTION IF EXISTS fn_get_pending_fee$$
CREATE FUNCTION fn_get_pending_fee(p_student_id INT)
RETURNS DECIMAL(12,2)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_pending DECIMAL(12,2) DEFAULT 0.00;

    SELECT COALESCE(SUM(net_payable - paid_amount), 0.00)
    INTO v_pending
    FROM student_fee_invoices
    WHERE student_id = p_student_id;

    RETURN GREATEST(v_pending, 0.00);
END$$

-- 11b. Stored Procedure with IN / OUT Parameters, Variables & IF-ELSEIF-ELSE
DROP PROCEDURE IF EXISTS sp_check_fee_status$$
CREATE PROCEDURE sp_check_fee_status(
    IN  p_student_id INT,
    OUT p_pending    DECIMAL(12,2),
    OUT p_status     VARCHAR(30)
)
BEGIN
    SET p_pending = fn_get_pending_fee(p_student_id);

    IF p_pending = 0.00 THEN
        SET p_status = 'CLEARED';
    ELSEIF p_pending < 15000.00 THEN
        SET p_status = 'LOW_PENDING';
    ELSE
        SET p_status = 'HIGH_PENDING';
    END IF;
END$$

-- 11c. Cursor & Error Handling (DECLARE CONTINUE HANDLER FOR NOT FOUND)
DROP PROCEDURE IF EXISTS sp_list_pending_summary$$
CREATE PROCEDURE sp_list_pending_summary()
BEGIN
    DECLARE v_done    INT DEFAULT 0;
    DECLARE v_roll    VARCHAR(30);
    DECLARE v_name    VARCHAR(120);
    DECLARE v_balance DECIMAL(12,2);
    DECLARE v_report  TEXT DEFAULT '';

    DECLARE cur_pending CURSOR FOR
        SELECT s.roll_no, u.full_name, (inv.net_payable - inv.paid_amount)
        FROM students s
        JOIN users u ON s.user_id = u.id
        JOIN student_fee_invoices inv ON s.id = inv.student_id
        WHERE inv.paid_amount < inv.net_payable;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;

    OPEN cur_pending;
    read_loop: LOOP
        FETCH cur_pending INTO v_roll, v_name, v_balance;
        IF v_done = 1 THEN
            LEAVE read_loop;
        END IF;
        SET v_report = CONCAT(v_report, v_roll, ' (', v_name, '): INR ', v_balance, ' | ');
    END LOOP;
    CLOSE cur_pending;

    SELECT IF(v_report = '', 'All students cleared!', v_report) AS pending_summary;
END$$

-- 11d. Trigger Example (Audit log when a new penalty is inserted)
-- Uncomment to enable if you want automatic audit logging on penalties:
-- DROP TRIGGER IF EXISTS trg_after_penalty_insert$$
-- CREATE TRIGGER trg_after_penalty_insert
-- AFTER INSERT ON penalties
-- FOR EACH ROW
-- BEGIN
--     INSERT INTO audit_logs (actor_user_id, actor_role, action, entity_type, entity_id, description)
--     VALUES (NEW.imposed_by_user_id, 'admin', 'PENALTY_CREATED', 'penalties', NEW.id,
--             CONCAT('Fine imposed: ', NEW.code, ' - INR ', NEW.amount));
-- END$$

DELIMITER ;

-- Quick test calls (safe read-only):
-- SELECT fn_get_pending_fee(1) AS alex_pending;
-- CALL sp_check_fee_status(1, @bal, @st); SELECT @bal, @st;
-- CALL sp_list_pending_summary();

-- =====================================================================
-- 12. Transactions & ACID Properties (SAVEPOINT + ROLLBACK Demo)
-- =====================================================================
START TRANSACTION;
    -- Atomicity: Both statements succeed together or roll back together
    UPDATE student_fee_invoices SET paid_amount = paid_amount + 1000.00 WHERE id = 1;
    SAVEPOINT after_partial_credit;

    UPDATE student_fee_invoices SET paid_amount = paid_amount + 500.00 WHERE id = 1;
    ROLLBACK TO SAVEPOINT after_partial_credit;

    -- Full rollback so live EduPay balance remains untouched:
ROLLBACK;

-- =====================================================================
-- 13. Normalization Summary (1NF -> 2NF -> 3NF -> BCNF) in EduPay 2.0
-- ---------------------------------------------------------------------
--  * 1NF: Every column holds atomic values (no comma-separated fees).
--  * 2NF: Non-key columns depend on the whole PK (e.g., fee_structures
--         separates course fee heads from student enrollments).
--  * 3NF: No transitive dependencies (course name/dept live in courses,
--         user email/name live in users, linked by FKs in students).
--  * BCNF: Every determinant is a candidate key (email, roll_no,
--          invoice_number, payment_number are all UNIQUE keys).
--  * Lossless Join & Dependency Preservation: Decomposing students,
--    users, courses, and fee_structures joins back via PK-FK without
--    losing rows or violating functional dependencies.
-- =====================================================================
