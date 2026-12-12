const { pool } = require('../config/db');
const calculationService = require('../services/calculationService');
const auditService = require('../services/auditService');

/**
 * Helper to ensure student ID is present on req.user.
 */
function getStudentId(req) {
  if (!req.user || !req.user.studentId) {
    const error = new Error('Current user is not associated with an enrolled student profile.');
    error.statusCode = 403;
    throw error;
  }
  return req.user.studentId;
}

/**
 * GET /api/student/dashboard
 */
async function getDashboard(req, res, next) {
  try {
    const studentId = getStudentId(req);

    // 1. Fetch Student Info
    const [students] = await pool.query(
      `SELECT s.*, u.full_name, u.email, u.phone, u.avatar_url, c.name AS course_name
       FROM students s
       JOIN users u ON s.user_id = u.id
       JOIN courses c ON s.course_id = c.id
       WHERE s.id = ?`,
      [studentId]
    );

    if (students.length === 0) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const student = students[0];

    // 2. Fetch Active Invoice
    const [invoices] = await pool.query(
      `SELECT * FROM student_fee_invoices 
       WHERE student_id = ? 
       ORDER BY id DESC LIMIT 1`,
      [studentId]
    );

    const invoice = invoices[0] || null;

    let totalFees = 0;
    let paidAmount = 0;
    let pendingAmount = 0;
    let scholarshipDiscount = 0;
    let penaltyAmount = 0;
    let dueDate = null;
    let paymentPercentage = 0;

    if (invoice) {
      totalFees = Number(invoice.net_payable);
      paidAmount = Number(invoice.paid_amount);
      pendingAmount = calculationService.calculateOutstanding({
        netPayable: totalFees,
        paidAmount
      });
      scholarshipDiscount = Number(invoice.scholarship_discount);
      penaltyAmount = Number(invoice.penalty_amount);
      dueDate = invoice.due_date;
      if (totalFees > 0) {
        paymentPercentage = Math.min(100, Math.round((paidAmount / totalFees) * 100));
      }
    }

    // 3. Recent 5 Transactions
    const [transactions] = await pool.query(
      `SELECT p.id, p.payment_number, p.amount, p.method, p.reference_number, p.category, 
              p.status, p.captured_at, inv.semester
       FROM payments p
       JOIN student_fee_invoices inv ON p.invoice_id = inv.id
       WHERE p.student_id = ?
       ORDER BY p.captured_at DESC
       LIMIT 5`,
      [studentId]
    );

    // 4. Notifications
    const [notifications] = await pool.query(
      `SELECT * FROM notifications 
       WHERE (student_id = ? OR student_id IS NULL)
       ORDER BY created_at DESC LIMIT 5`,
      [studentId]
    );

    res.json({
      success: true,
      student: {
        id: student.student_code,
        dbId: student.id,
        name: student.full_name,
        rollNo: student.roll_no,
        email: student.email,
        phone: student.phone,
        avatar: student.avatar_url,
        department: student.department,
        course: student.course_name,
        semester: student.current_semester,
        academicYear: student.academic_year
      },
      metrics: {
        totalFees,
        paidAmount,
        pendingAmount,
        scholarshipDiscount,
        penaltyAmount,
        dueDate,
        paymentPercentage
      },
      invoice: invoice ? {
        ...invoice,
        gross_amount: Number(invoice.gross_amount),
        net_payable: Number(invoice.net_payable),
        paid_amount: Number(invoice.paid_amount),
        scholarship_discount: Number(invoice.scholarship_discount),
        penalty_amount: Number(invoice.penalty_amount),
        outstanding: pendingAmount
      } : null,
      recentTransactions: transactions.map(t => ({
        id: t.payment_number,
        amount: Number(t.amount),
        method: t.method,
        reference: t.reference_number,
        status: t.status === 'captured' ? 'Successful' : t.status,
        date: t.captured_at,
        category: t.category,
        semester: t.semester
      })),
      notifications
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/student/profile
 */
async function getProfile(req, res, next) {
  try {
    const studentId = getStudentId(req);

    const [rows] = await pool.query(
      `SELECT s.*, u.full_name, u.email, u.phone, u.avatar_url, c.name AS course_name, c.code AS course_code
       FROM students s
       JOIN users u ON s.user_id = u.id
       JOIN courses c ON s.course_id = c.id
       WHERE s.id = ?`,
      [studentId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const s = rows[0];
    res.json({
      success: true,
      profile: {
        id: s.student_code,
        dbId: s.id,
        userId: s.user_id,
        name: s.full_name,
        rollNo: s.roll_no,
        email: s.email,
        phone: s.phone,
        avatar: s.avatar_url,
        department: s.department,
        course: s.course_name,
        semester: s.current_semester,
        academicYear: s.academic_year,
        admissionDate: s.admission_date,
        status: s.status
      }
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/student/profile
 */
async function updateProfile(req, res, next) {
  try {
    const studentId = getStudentId(req);
    const { phone, avatar } = req.body;

    // Students can update their phone number and avatar image, never role or financial balances
    const [students] = await pool.query('SELECT user_id FROM students WHERE id = ?', [studentId]);
    if (students.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    const userId = students[0].user_id;

    await pool.query(
      `UPDATE users 
       SET phone = COALESCE(?, phone), 
           avatar_url = COALESCE(?, avatar_url),
           updated_at = NOW()
       WHERE id = ?`,
      [phone || null, avatar || null, userId]
    );

    await auditService.logAction({
      actorUserId: req.user.userId,
      actorEmail: req.user.email,
      actorRole: 'student',
      action: 'PROFILE_UPDATED',
      entity: 'users',
      entityId: userId,
      afterState: { phone, avatar },
      ipAddress: req.ip
    });

    res.json({
      success: true,
      message: 'Profile updated successfully.'
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/student/fees
 */
async function getFees(req, res, next) {
  try {
    const studentId = getStudentId(req);

    const [invoices] = await pool.query(
      `SELECT * FROM student_fee_invoices 
       WHERE student_id = ? 
       ORDER BY id DESC`,
      [studentId]
    );

    if (invoices.length === 0) {
      return res.json({ success: true, invoices: [], currentInvoice: null });
    }

    const currentInvoice = invoices[0];
    const outstanding = calculationService.calculateOutstanding({
      netPayable: currentInvoice.net_payable,
      paidAmount: currentInvoice.paid_amount
    });

    res.json({
      success: true,
      currentInvoice: {
        ...currentInvoice,
        gross_amount: Number(currentInvoice.gross_amount),
        net_payable: Number(currentInvoice.net_payable),
        paid_amount: Number(currentInvoice.paid_amount),
        scholarship_discount: Number(currentInvoice.scholarship_discount),
        penalty_amount: Number(currentInvoice.penalty_amount),
        outstanding
      },
      allInvoices: invoices
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/student/payments
 */
async function getPayments(req, res, next) {
  try {
    const studentId = getStudentId(req);
    const { search, limit = 50, offset = 0 } = req.query;

    let sql = `
      SELECT p.*, inv.semester, inv.invoice_number, r.receipt_number
      FROM payments p
      JOIN student_fee_invoices inv ON p.invoice_id = inv.id
      LEFT JOIN receipts r ON r.payment_id = p.id
      WHERE p.student_id = ?
    `;
    const params = [studentId];

    if (search) {
      sql += ' AND (p.payment_number LIKE ? OR p.reference_number LIKE ? OR p.method LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s);
    }

    sql += ' ORDER BY p.captured_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit, 10), parseInt(offset, 10));

    const [payments] = await pool.query(sql, params);

    res.json({
      success: true,
      payments: payments.map(p => ({
        id: p.payment_number,
        dbId: p.id,
        amount: Number(p.amount),
        method: p.method,
        reference: p.reference_number,
        category: p.category,
        semester: p.semester,
        status: p.status === 'captured' ? 'Successful' : p.status,
        date: p.captured_at,
        receiptId: p.receipt_number
      }))
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/student/receipts
 */
async function getReceipts(req, res, next) {
  try {
    const studentId = getStudentId(req);

    const [receipts] = await pool.query(
      `SELECT r.*, p.payment_number, p.method, p.reference_number, p.category, 
              inv.semester, inv.invoice_number,
              s.roll_no, s.department, u.full_name AS student_name
       FROM receipts r
       JOIN payments p ON r.payment_id = p.id
       JOIN student_fee_invoices inv ON r.invoice_id = inv.id
       JOIN students s ON r.student_id = s.id
       JOIN users u ON s.user_id = u.id
       WHERE r.student_id = ?
       ORDER BY r.date_issued DESC`,
      [studentId]
    );

    res.json({
      success: true,
      receipts: receipts.map(r => ({
        id: r.receipt_number,
        transactionId: r.payment_number,
        amount: Number(r.amount),
        amountWords: calculationService.numberToWords(r.amount) + ' Rupees Only',
        date: r.date_issued,
        method: r.method,
        reference: r.reference_number,
        category: r.category,
        semester: r.semester,
        studentName: r.student_name,
        rollNo: r.roll_no,
        department: r.department
      }))
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/student/scholarships
 */
async function getScholarships(req, res, next) {
  try {
    const studentId = getStudentId(req);

    const [scholarships] = await pool.query(
      `SELECT * FROM scholarships 
       WHERE student_id = ? 
       ORDER BY created_at DESC`,
      [studentId]
    );

    res.json({
      success: true,
      scholarships: scholarships.map(s => ({
        id: s.code,
        dbId: s.id,
        name: s.name,
        category: s.category,
        appliedAmount: Number(s.applied_amount),
        approvedAmount: Number(s.approved_amount),
        status: s.status,
        dateApplied: s.date_applied,
        decisionDate: s.decision_date,
        gpa: s.gpa,
        remarks: s.remarks
      }))
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/student/scholarships (Apply)
 */
async function applyScholarship(req, res, next) {
  try {
    const studentId = getStudentId(req);
    const { name, category, appliedAmount, gpa, remarks } = req.body;

    if (!name || !appliedAmount || Number(appliedAmount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Scholarship scheme name and valid requested amount are required.'
      });
    }

    const code = 'SCH-' + Math.floor(100 + Math.random() * 900);

    const [result] = await pool.query(
      `INSERT INTO scholarships 
       (code, student_id, name, category, gpa, applied_amount, approved_amount, status, date_applied, remarks)
       VALUES (?, ?, ?, ?, ?, ?, 0.00, 'Pending', CURDATE(), ?)`,
      [
        code,
        studentId,
        name.trim(),
        category || 'Academic Merit',
        gpa ? parseFloat(gpa) : null,
        Number(appliedAmount),
        remarks || null
      ]
    );

    // Notify student
    await pool.query(
      `INSERT INTO notifications (student_id, title, message, type)
       VALUES (?, 'Scholarship Application Submitted', ?, 'info')`,
      [
        studentId,
        `Your application for "${name}" has been received and is queued for verification.`
      ]
    );

    await auditService.logAction({
      actorUserId: req.user.userId,
      actorEmail: req.user.email,
      actorRole: 'student',
      action: 'SCHOLARSHIP_APPLIED',
      entity: 'scholarships',
      entityId: result.insertId,
      afterState: { code, name, appliedAmount, gpa },
      ipAddress: req.ip
    });

    res.status(201).json({
      success: true,
      message: 'Scholarship application submitted successfully.',
      scholarship: {
        id: code,
        dbId: result.insertId,
        name,
        category,
        appliedAmount: Number(appliedAmount),
        approvedAmount: 0,
        status: 'Pending',
        dateApplied: new Date().toISOString().split('T')[0]
      }
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/student/notifications
 */
async function getNotifications(req, res, next) {
  try {
    const studentId = getStudentId(req);

    const [rows] = await pool.query(
      `SELECT * FROM notifications 
       WHERE student_id = ? OR student_id IS NULL 
       ORDER BY created_at DESC LIMIT 30`,
      [studentId]
    );

    res.json({
      success: true,
      notifications: rows.map(n => ({
        id: n.id,
        title: n.title,
        message: n.message,
        type: n.type,
        read: Boolean(n.is_read),
        time: n.created_at
      }))
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/student/notifications/:id/read
 */
async function markNotificationRead(req, res, next) {
  try {
    const studentId = getStudentId(req);
    const { id } = req.params;

    await pool.query(
      `UPDATE notifications SET is_read = TRUE 
       WHERE id = ? AND (student_id = ? OR student_id IS NULL)`,
      [id, studentId]
    );

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboard,
  getProfile,
  updateProfile,
  getFees,
  getPayments,
  getReceipts,
  getScholarships,
  applyScholarship,
  getNotifications,
  markNotificationRead
};
