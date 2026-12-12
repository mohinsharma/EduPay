const { pool } = require('../config/db');

/**
 * GET /api/admin/reports/collections
 */
async function getCollectionsReport(req, res, next) {
  try {
    // 1. Overall stats
    const [summaryRows] = await pool.query(
      `SELECT 
         COUNT(DISTINCT s.id) AS total_students,
         COALESCE(SUM(inv.gross_amount), 0.00) AS total_gross,
         COALESCE(SUM(inv.scholarship_discount), 0.00) AS total_scholarships,
         COALESCE(SUM(inv.penalty_amount), 0.00) AS total_penalties,
         COALESCE(SUM(inv.net_payable), 0.00) AS total_receivable,
         COALESCE(SUM(inv.paid_amount), 0.00) AS total_collected,
         COALESCE(SUM(inv.net_payable - inv.paid_amount), 0.00) AS total_pending,
         ROUND((SUM(inv.paid_amount) / SUM(inv.net_payable)) * 100, 2) AS collection_rate_pct
       FROM students s
       LEFT JOIN student_fee_invoices inv ON s.id = inv.student_id`
    );

    // 2. Departmental collection
    const [deptRows] = await pool.query('SELECT * FROM v_department_collection_stats');

    // 3. Payment Method Volume
    const [methodRows] = await pool.query(
      `SELECT 
         CASE 
           WHEN method LIKE 'UPI%' THEN 'UPI'
           WHEN method LIKE '%Card%' THEN 'Debit / Credit Card'
           WHEN method LIKE 'Net Banking%' THEN 'Net Banking'
           ELSE 'Other Online'
         END AS channel,
         COUNT(id) AS transaction_count,
         COALESCE(SUM(amount), 0.00) AS total_volume
       FROM payments
       WHERE status = 'captured'
       GROUP BY channel
       ORDER BY total_volume DESC`
    );

    res.json({
      success: true,
      report: {
        summary: summaryRows[0],
        departments: deptRows,
        channels: methodRows
      }
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/reports/pending-fees
 */
async function getPendingFeesReport(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT 
         s.student_code, s.roll_no, u.full_name AS student_name, u.email, u.phone,
         s.department, inv.semester, inv.net_payable, inv.paid_amount,
         (inv.net_payable - inv.paid_amount) AS outstanding_amount,
         inv.due_date,
         DATEDIFF(CURDATE(), inv.due_date) AS days_overdue
       FROM students s
       JOIN users u ON s.user_id = u.id
       JOIN student_fee_invoices inv ON s.id = inv.student_id
       WHERE inv.paid_amount < inv.net_payable
       ORDER BY days_overdue DESC, outstanding_amount DESC`
    );

    res.json({
      success: true,
      pendingReport: rows.map(r => ({
        studentCode: r.student_code,
        rollNo: r.roll_no,
        studentName: r.student_name,
        email: r.email,
        phone: r.phone,
        department: r.department,
        semester: r.semester,
        netPayable: Number(r.net_payable),
        paidAmount: Number(r.paid_amount),
        outstanding: Number(r.outstanding_amount),
        dueDate: r.due_date,
        isOverdue: r.days_overdue > 0,
        daysOverdue: Math.max(0, r.days_overdue)
      }))
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCollectionsReport,
  getPendingFeesReport
};
