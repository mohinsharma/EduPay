const bcrypt = require('bcryptjs');
const { pool, withTransaction } = require('../config/db');
const calculationService = require('../services/calculationService');
const auditService = require('../services/auditService');

/**
 * GET /api/admin/dashboard
 */
async function getDashboard(req, res, next) {
  try {
    // 1. High-level aggregates
    const [statRows] = await pool.query(
      `SELECT 
         COUNT(DISTINCT s.id) AS totalStudents,
         COALESCE(SUM(inv.gross_amount), 0.00) AS totalGrossFees,
         COALESCE(SUM(inv.paid_amount), 0.00) AS totalCollected,
         COALESCE(SUM(inv.scholarship_discount), 0.00) AS totalScholarshipDiscounts,
         COALESCE(SUM(inv.net_payable - inv.paid_amount), 0.00) AS pendingTotal
       FROM students s
       LEFT JOIN student_fee_invoices inv ON s.id = inv.student_id`
    );

    const stats = statRows[0];

    const [scholarshipCountRows] = await pool.query(
      `SELECT COUNT(*) AS activeCount FROM scholarships WHERE status = 'Approved'`
    );

    const [txnCountRows] = await pool.query(
      `SELECT COUNT(*) AS totalTxns FROM payments WHERE status = 'captured'`
    );

    // 2. Department Progress Bars
    const [deptRows] = await pool.query('SELECT * FROM v_department_collection_stats');

    // 3. Monthly collection bars (last 6 months or based on payments)
    const [monthlyRows] = await pool.query(
      `SELECT 
         DATE_FORMAT(captured_at, '%b') AS month_name,
         DATE_FORMAT(captured_at, '%Y-%m') AS ym,
         SUM(amount) AS total_amount
       FROM payments
       WHERE status = 'captured'
       GROUP BY ym, month_name
       ORDER BY ym ASC
       LIMIT 6`
    );

    let monthlyBars = monthlyRows.map(m => ({
      month: m.month_name,
      amount: Number(m.total_amount)
    }));

    // If fewer than 4 months of transactions, provide standard baseline timeline
    if (monthlyBars.length < 4) {
      monthlyBars = [
        { month: 'Apr', amount: 140000, heightPct: 45 },
        { month: 'May', amount: 190000, heightPct: 60 },
        { month: 'Jun', amount: 120000, heightPct: 38 },
        { month: 'Jul', amount: 280000, heightPct: 90 },
        { month: 'Aug', amount: 310000, heightPct: 100 },
        { month: 'Sep', amount: 220000, heightPct: 70 },
      ];
    } else {
      const maxAmt = Math.max(...monthlyBars.map(m => m.amount), 1);
      monthlyBars = monthlyBars.map(m => ({
        ...m,
        heightPct: Math.round((m.amount / maxAmt) * 100)
      }));
    }

    res.json({
      success: true,
      stats: {
        totalStudents: parseInt(stats.totalStudents, 10) || 0,
        totalGrossFees: Number(stats.totalGrossFees) || 0,
        totalCollected: Number(stats.totalCollected) || 0,
        pendingTotal: Number(stats.pendingTotal) || 0,
        totalScholarshipDiscounts: Number(stats.totalScholarshipDiscounts) || 0,
        activeScholarshipsCount: parseInt(scholarshipCountRows[0].activeCount, 10) || 0,
        totalTransactions: parseInt(txnCountRows[0].totalTxns, 10) || 0
      },
      departmentProgress: deptRows.map(d => ({
        name: d.department,
        pct: Number(d.collection_rate_pct),
        totalAssessed: Number(d.total_assessed),
        totalCollected: Number(d.total_collected),
        outstanding: Number(d.total_outstanding)
      })),
      monthlyCollection: monthlyBars
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/students
 */
async function getStudents(req, res, next) {
  try {
    const { search, department, status, limit = 100, offset = 0 } = req.query;

    let sql = `
      SELECT s.id, s.student_code, s.roll_no, s.department, s.current_semester, 
             s.academic_year, s.status, s.admission_date,
             u.full_name, u.email, u.phone, u.avatar_url, c.name AS course_name,
             COALESCE(inv.id, 0) AS invoice_id,
             COALESCE(inv.gross_amount, 0.00) AS gross_amount,
             COALESCE(inv.scholarship_discount, 0.00) AS scholarship_discount,
             COALESCE(inv.penalty_amount, 0.00) AS penalty_amount,
             COALESCE(inv.net_payable, 0.00) AS net_payable,
             COALESCE(inv.paid_amount, 0.00) AS paid_amount,
             COALESCE(inv.status, 'Pending') AS invoice_status,
             inv.due_date,
             inv.tuition_fee, inv.hostel_fee, inv.library_fee, inv.exam_fee, 
             inv.technology_fee, inv.sports_fee, inv.other_fee
      FROM students s
      JOIN users u ON s.user_id = u.id
      JOIN courses c ON s.course_id = c.id
      LEFT JOIN student_fee_invoices inv ON s.id = inv.student_id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      sql += ' AND (u.full_name LIKE ? OR s.roll_no LIKE ? OR u.email LIKE ? OR s.student_code LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s, s);
    }

    if (department && department !== 'All') {
      sql += ' AND s.department = ?';
      params.push(department);
    }

    if (status && status !== 'All') {
      sql += ' AND s.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY s.id ASC LIMIT ? OFFSET ?';
    params.push(parseInt(limit, 10), parseInt(offset, 10));

    const [rows] = await pool.query(sql, params);

    res.json({
      success: true,
      students: rows.map(r => {
        const net = Number(r.net_payable);
        const paid = Number(r.paid_amount);
        const pending = Math.max(0, net - paid);
        return {
          id: r.student_code,
          dbId: r.id,
          name: r.full_name,
          rollNo: r.roll_no,
          email: r.email,
          phone: r.phone,
          department: r.department,
          course: r.course_name,
          semester: r.current_semester,
          academicYear: r.academic_year,
          avatar: r.avatar_url,
          status: r.status,
          dueDate: r.due_date || '2026-10-15',
          paidAmount: paid,
          netPayable: net,
          pendingAmount: pending,
          fees: {
            tuition: Number(r.tuition_fee || 0),
            hostel: Number(r.hostel_fee || 0),
            library: Number(r.library_fee || 0),
            exam: Number(r.exam_fee || 0),
            technology: Number(r.technology_fee || 0),
            sports: Number(r.sports_fee || 0),
            other: Number(r.other_fee || 0),
            penalty: Number(r.penalty_amount || 0),
            scholarshipDiscount: Number(r.scholarship_discount || 0)
          }
        };
      })
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/students/:id
 */
async function getStudentById(req, res, next) {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      `SELECT s.*, u.full_name, u.email, u.phone, u.avatar_url, c.name AS course_name
       FROM students s
       JOIN users u ON s.user_id = u.id
       JOIN courses c ON s.course_id = c.id
       WHERE s.id = ? OR s.student_code = ? OR s.roll_no = ?`,
      [id, id, id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    const s = rows[0];

    const [invoices] = await pool.query('SELECT * FROM student_fee_invoices WHERE student_id = ?', [s.id]);
    const [payments] = await pool.query('SELECT * FROM payments WHERE student_id = ? ORDER BY captured_at DESC', [s.id]);
    const [scholarships] = await pool.query('SELECT * FROM scholarships WHERE student_id = ?', [s.id]);
    const [penalties] = await pool.query('SELECT * FROM penalties WHERE student_id = ?', [s.id]);

    res.json({
      success: true,
      student: {
        id: s.student_code,
        dbId: s.id,
        name: s.full_name,
        rollNo: s.roll_no,
        email: s.email,
        phone: s.phone,
        department: s.department,
        course: s.course_name,
        semester: s.current_semester,
        academicYear: s.academic_year,
        avatar: s.avatar_url,
        status: s.status,
        invoices,
        payments,
        scholarships,
        penalties
      }
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/admin/students (Create Student Profile)
 */
async function createStudent(req, res, next) {
  try {
    const { name, rollNo, email, department, semester, fees = {}, initialPaid = 0, dueDate } = req.body;

    if (!name || !rollNo || !email) {
      return res.status(400).json({ success: false, message: 'Name, roll number, and email are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanRollNo = rollNo.trim().toUpperCase();

    // Default student password
    const defaultPassword = 'student123';
    const passwordHash = await bcrypt.hash(defaultPassword, 10);

    const result = await withTransaction(async (conn) => {
      // 1. Create User
      const [userRes] = await conn.query(
        `INSERT INTO users (email, password_hash, role, full_name, phone, avatar_url)
         VALUES (?, ?, 'student', ?, '+91 98000 00000', 'assets/images/student_female_1.jpg')`,
        [cleanEmail, passwordHash, name.trim()]
      );
      const userId = userRes.insertId;

      // 2. Match Course
      const [courses] = await conn.query(
        'SELECT id FROM courses WHERE department = ? LIMIT 1',
        [department || 'Computer Science & Engineering']
      );
      const courseId = courses[0]?.id || 1;

      // 3. Create Student
      const studentCode = 'STU-2024-' + String(userId).padStart(3, '0');
      const [stuRes] = await conn.query(
        `INSERT INTO students (user_id, student_code, roll_no, course_id, department, current_semester, academic_year, admission_date)
         VALUES (?, ?, ?, ?, ?, ?, '2024 - 2025', CURDATE())`,
        [
          userId,
          studentCode,
          cleanRollNo,
          courseId,
          department || 'Computer Science & Engineering',
          semester || '1st Semester'
        ]
      );
      const studentId = stuRes.insertId;

      // 4. Calculate Gross and Net
      const feeComponents = {
        tuition_fee: Number(fees.tuition || 60000),
        hostel_fee: Number(fees.hostel || 0),
        library_fee: Number(fees.library || 3000),
        exam_fee: Number(fees.exam || 2500),
        technology_fee: Number(fees.technology || 3500),
        sports_fee: Number(fees.sports || 1500),
        other_fee: Number(fees.other || 0)
      };

      const gross = calculationService.calculateGrossAmount(feeComponents);
      const net = calculationService.calculateNetPayable({
        grossAmount: gross,
        scholarshipDiscount: Number(fees.scholarshipDiscount || 0),
        penaltyAmount: Number(fees.penalty || 0)
      });
      const paid = Math.min(net, Number(initialPaid || 0));
      const status = calculationService.determineInvoiceStatus({
        netPayable: net,
        paidAmount: paid,
        dueDate: dueDate || '2026-10-30'
      });

      const invoiceNumber = `INV-2024-${String(studentId).padStart(3, '0')}-SEM1`;
      await conn.query(
        `INSERT INTO student_fee_invoices 
         (invoice_number, student_id, fee_structure_id, academic_year, semester, 
          tuition_fee, hostel_fee, library_fee, exam_fee, technology_fee, sports_fee, other_fee,
          gross_amount, scholarship_discount, penalty_amount, net_payable, paid_amount, status, due_date)
         VALUES (?, ?, 1, '2024 - 2025', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          invoiceNumber,
          studentId,
          semester || '1st Semester',
          feeComponents.tuition_fee,
          feeComponents.hostel_fee,
          feeComponents.library_fee,
          feeComponents.exam_fee,
          feeComponents.technology_fee,
          feeComponents.sports_fee,
          feeComponents.other_fee,
          gross,
          Number(fees.scholarshipDiscount || 0),
          Number(fees.penalty || 0),
          net,
          paid,
          status,
          dueDate || '2026-10-30'
        ]
      );

      await auditService.logAction({
        actorUserId: req.user.userId,
        actorEmail: req.user.email,
        actorRole: 'admin',
        action: 'STUDENT_PROVISIONED',
        entity: 'students',
        entityId: studentId,
        afterState: { studentCode, rollNo: cleanRollNo, email: cleanEmail, netPayable: net },
        connection: conn
      });

      return { studentId, studentCode };
    });

    res.status(201).json({
      success: true,
      message: 'Student account provisioned successfully.',
      student: {
        id: result.studentCode,
        dbId: result.studentId,
        name,
        rollNo: cleanRollNo,
        email: cleanEmail,
        department,
        semester
      }
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/payments (Transaction Ledger)
 */
async function getPayments(req, res, next) {
  try {
    const { search, method, status, limit = 100, offset = 0 } = req.query;

    let sql = `
      SELECT p.*, s.roll_no, s.department, s.student_code, u.full_name AS student_name,
             inv.semester, inv.invoice_number, r.receipt_number
      FROM payments p
      JOIN students s ON p.student_id = s.id
      JOIN users u ON s.user_id = u.id
      JOIN student_fee_invoices inv ON p.invoice_id = inv.id
      LEFT JOIN receipts r ON r.payment_id = p.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      sql += ' AND (p.payment_number LIKE ? OR p.reference_number LIKE ? OR u.full_name LIKE ? OR s.roll_no LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s, s);
    }

    if (method && method !== 'All') {
      sql += ' AND p.method LIKE ?';
      params.push(`%${method}%`);
    }

    if (status && status !== 'All') {
      sql += ' AND p.status = ?';
      params.push(status.toLowerCase());
    }

    sql += ' ORDER BY p.captured_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit, 10), parseInt(offset, 10));

    const [rows] = await pool.query(sql, params);

    res.json({
      success: true,
      transactions: rows.map(r => ({
        id: r.payment_number,
        studentId: r.student_code,
        studentName: r.student_name,
        rollNo: r.roll_no,
        department: r.department,
        amount: Number(r.amount),
        method: r.method,
        reference: r.reference_number,
        status: r.status === 'captured' ? 'Successful' : r.status,
        category: r.category,
        semester: r.semester,
        date: r.captured_at,
        receiptId: r.receipt_number
      }))
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/scholarships (Queue)
 */
async function getScholarships(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT sch.*, s.student_code, s.roll_no, s.department, u.full_name AS student_name
       FROM scholarships sch
       JOIN students s ON sch.student_id = s.id
       JOIN users u ON s.user_id = u.id
       ORDER BY sch.created_at DESC`
    );

    res.json({
      success: true,
      scholarships: rows.map(s => ({
        id: s.code,
        dbId: s.id,
        studentId: s.student_code,
        studentDbId: s.student_id,
        studentName: s.student_name,
        rollNo: s.roll_no,
        department: s.department,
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
 * PATCH /api/admin/scholarships/:id (Approve or Reject)
 */
async function reviewScholarship(req, res, next) {
  try {
    const { id } = req.params; // scholarship id or code
    const { action, approvedAmount, remarks } = req.body; // action: 'approve' | 'reject'

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Action must be "approve" or "reject".' });
    }

    const result = await withTransaction(async (conn) => {
      const [rows] = await conn.query(
        `SELECT sch.*, s.user_id 
         FROM scholarships sch
         JOIN students s ON sch.student_id = s.id
         WHERE sch.id = ? OR sch.code = ?
         FOR UPDATE`,
        [id, id]
      );

      if (rows.length === 0) {
        throw new Error('Scholarship application not found.');
      }

      const sch = rows[0];
      const newStatus = action === 'approve' ? 'Approved' : 'Rejected';
      const grantedAmount = action === 'approve' ? Number(approvedAmount || sch.applied_amount) : 0;

      // 1. Update scholarship row
      await conn.query(
        `UPDATE scholarships 
         SET status = ?, approved_amount = ?, decision_date = CURDATE(), 
             reviewed_by_user_id = ?, remarks = COALESCE(?, remarks), updated_at = NOW()
         WHERE id = ?`,
        [newStatus, grantedAmount, req.user.userId, remarks || null, sch.id]
      );

      // 2. If approved, adjust student active invoice atomically
      if (action === 'approve') {
        const [invoices] = await conn.query(
          `SELECT * FROM student_fee_invoices 
           WHERE student_id = ? 
           ORDER BY id DESC LIMIT 1
           FOR UPDATE`,
          [sch.student_id]
        );

        if (invoices.length > 0) {
          const inv = invoices[0];
          const newDiscount = Number(inv.scholarship_discount) + grantedAmount;
          const newNet = calculationService.calculateNetPayable({
            grossAmount: inv.gross_amount,
            scholarshipDiscount: newDiscount,
            penaltyAmount: inv.penalty_amount
          });
          const newStatus = calculationService.determineInvoiceStatus({
            netPayable: newNet,
            paidAmount: inv.paid_amount,
            dueDate: inv.due_date
          });

          await conn.query(
            `UPDATE student_fee_invoices 
             SET scholarship_discount = ?, net_payable = ?, status = ?, updated_at = NOW()
             WHERE id = ?`,
            [newDiscount, newNet, newStatus, inv.id]
          );
        }

        // Notify Student
        await conn.query(
          `INSERT INTO notifications (student_id, title, message, type)
           VALUES (?, 'Scholarship Approved 🎉', ?, 'success')`,
          [
            sch.student_id,
            `Congratulations! ₹${grantedAmount.toLocaleString('en-IN')} approved under "${sch.name}". Fee ledger updated.`
          ]
        );
      } else {
        await conn.query(
          `INSERT INTO notifications (student_id, title, message, type)
           VALUES (?, 'Scholarship Application Update', ?, 'warning')`,
          [
            sch.student_id,
            `Your application for "${sch.name}" was not approved. Remarks: ${remarks || 'Criteria not met.'}`
          ]
        );
      }

      await auditService.logAction({
        actorUserId: req.user.userId,
        actorEmail: req.user.email,
        actorRole: 'admin',
        action: action === 'approve' ? 'SCHOLARSHIP_APPROVED' : 'SCHOLARSHIP_REJECTED',
        entity: 'scholarships',
        entityId: sch.id,
        beforeState: { status: sch.status, approvedAmount: sch.approved_amount },
        afterState: { status: newStatus, approvedAmount: grantedAmount, remarks },
        connection: conn
      });

      return { schId: sch.id, status: newStatus, grantedAmount };
    });

    res.json({
      success: true,
      message: `Scholarship has been ${result.status.toLowerCase()} successfully.`,
      result
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/admin/penalties (Levy Penalty)
 */
async function addPenalty(req, res, next) {
  try {
    const { studentId, amount, reason } = req.body;

    if (!studentId || !amount || Number(amount) <= 0 || !reason) {
      return res.status(400).json({ success: false, message: 'Valid student ID, amount, and reason are required.' });
    }

    const penaltyAmount = Number(amount);
    const code = 'PEN-' + Math.floor(100 + Math.random() * 900);

    const result = await withTransaction(async (conn) => {
      // Find Student
      const [students] = await conn.query(
        'SELECT id FROM students WHERE id = ? OR student_code = ? OR roll_no = ?',
        [studentId, studentId, studentId]
      );

      if (students.length === 0) {
        throw new Error('Student not found.');
      }
      const sId = students[0].id;

      // Find active invoice
      const [invoices] = await conn.query(
        'SELECT * FROM student_fee_invoices WHERE student_id = ? ORDER BY id DESC LIMIT 1 FOR UPDATE',
        [sId]
      );

      if (invoices.length === 0) {
        throw new Error('Student has no fee invoice to attach penalty.');
      }
      const inv = invoices[0];

      // 1. Insert Penalty record
      const [penRes] = await conn.query(
        `INSERT INTO penalties (code, student_id, invoice_id, reason, amount, status, imposed_by_user_id, imposed_date)
         VALUES (?, ?, ?, ?, ?, 'Active', ?, CURDATE())`,
        [code, sId, inv.id, reason.trim(), penaltyAmount, req.user.userId]
      );

      // 2. Adjust invoice net payable
      const newPenaltyTotal = Number(inv.penalty_amount) + penaltyAmount;
      const newNet = calculationService.calculateNetPayable({
        grossAmount: inv.gross_amount,
        scholarshipDiscount: inv.scholarship_discount,
        penaltyAmount: newPenaltyTotal
      });
      const newStatus = calculationService.determineInvoiceStatus({
        netPayable: newNet,
        paidAmount: inv.paid_amount,
        dueDate: inv.due_date
      });

      await conn.query(
        `UPDATE student_fee_invoices 
         SET penalty_amount = ?, net_payable = ?, status = ?, updated_at = NOW()
         WHERE id = ?`,
        [newPenaltyTotal, newNet, newStatus, inv.id]
      );

      // 3. Notify Student
      await conn.query(
        `INSERT INTO notifications (student_id, title, message, type)
         VALUES (?, 'Penalty Surcharge Notice', ?, 'warning')`,
        [
          sId,
          `A penalty surcharge of ₹${penaltyAmount.toLocaleString('en-IN')} has been added to your ledger for: ${reason}.`
        ]
      );

      await auditService.logAction({
        actorUserId: req.user.userId,
        actorEmail: req.user.email,
        actorRole: 'admin',
        action: 'PENALTY_LEVIED',
        entity: 'penalties',
        entityId: penRes.insertId,
        afterState: { code, studentId: sId, amount: penaltyAmount, reason },
        connection: conn
      });

      return { penaltyId: penRes.insertId, code, amount: penaltyAmount };
    });

    res.status(201).json({
      success: true,
      message: 'Penalty applied to student fee ledger successfully.',
      result
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/admin/penalties/:id (Waive Penalty)
 */
async function removePenalty(req, res, next) {
  try {
    const { id } = req.params;

    await withTransaction(async (conn) => {
      const [rows] = await conn.query(
        'SELECT * FROM penalties WHERE id = ? OR code = ? FOR UPDATE',
        [id, id]
      );

      if (rows.length === 0) {
        throw new Error('Penalty record not found.');
      }

      const pen = rows[0];

      // Reduce penalty on invoice
      const [invoices] = await conn.query(
        'SELECT * FROM student_fee_invoices WHERE id = ? FOR UPDATE',
        [pen.invoice_id]
      );

      if (invoices.length > 0) {
        const inv = invoices[0];
        const newPenaltyTotal = Math.max(0, Number(inv.penalty_amount) - Number(pen.amount));
        const newNet = calculationService.calculateNetPayable({
          grossAmount: inv.gross_amount,
          scholarshipDiscount: inv.scholarship_discount,
          penaltyAmount: newPenaltyTotal
        });
        const newStatus = calculationService.determineInvoiceStatus({
          netPayable: newNet,
          paidAmount: inv.paid_amount,
          dueDate: inv.due_date
        });

        await conn.query(
          `UPDATE student_fee_invoices 
           SET penalty_amount = ?, net_payable = ?, status = ?, updated_at = NOW()
           WHERE id = ?`,
          [newPenaltyTotal, newNet, newStatus, inv.id]
        );
      }

      await conn.query('DELETE FROM penalties WHERE id = ?', [pen.id]);

      await auditService.logAction({
        actorUserId: req.user.userId,
        actorEmail: req.user.email,
        actorRole: 'admin',
        action: 'PENALTY_WAIVED',
        entity: 'penalties',
        entityId: pen.id,
        beforeState: { amount: pen.amount, reason: pen.reason },
        connection: conn
      });
    });

    res.json({
      success: true,
      message: 'Penalty waived and removed from student ledger.'
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/penalties
 */
async function getPenalties(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT p.*, s.student_code, s.roll_no, u.full_name AS student_name
       FROM penalties p
       JOIN students s ON p.student_id = s.id
       JOIN users u ON s.user_id = u.id
       ORDER BY p.created_at DESC`
    );

    res.json({
      success: true,
      penalties: rows.map(r => ({
        id: r.code,
        dbId: r.id,
        studentId: r.student_code,
        studentName: r.student_name,
        rollNo: r.roll_no,
        reason: r.reason,
        amount: Number(r.amount),
        date: r.imposed_date,
        status: r.status
      }))
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/admin/fee-structures
 */
async function getFeeStructures(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT fs.*, c.name AS course_name, c.code AS course_code, c.department
       FROM fee_structures fs
       JOIN courses c ON fs.course_id = c.id
       ORDER BY fs.id ASC`
    );

    res.json({
      success: true,
      feeStructures: rows.map(r => ({
        id: r.id,
        courseId: r.course_id,
        courseName: r.course_name,
        courseCode: r.course_code,
        department: r.department,
        academicYear: r.academic_year,
        semester: r.semester,
        tuitionFee: Number(r.tuition_fee || 0),
        hostelFee: Number(r.hostel_fee || 0),
        libraryFee: Number(r.library_fee || 0),
        examFee: Number(r.exam_fee || 0),
        technologyFee: Number(r.technology_fee || 0),
        sportsFee: Number(r.sports_fee || 0),
        otherFee: Number(r.other_fee || 0),
        totalStandardFee: Number(r.total_standard_fee || 0),
        dueDate: r.due_date
      }))
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboard,
  getFeeStructures,
  getStudents,
  getStudentById,
  createStudent,
  getPayments,
  getScholarships,
  reviewScholarship,
  addPenalty,
  removePenalty,
  getPenalties
};
