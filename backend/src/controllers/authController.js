const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool, withTransaction } = require('../config/db');
const auditService = require('../services/auditService');

const JWT_SECRET = process.env.JWT_SECRET || 'edupay_super_secure_jwt_secret_key_minimum_32_characters_long_2026';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

function generateToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

/**
 * POST /api/auth/login
 */
async function login(req, res, next) {
  try {
    const { identifier, password, role } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please enter both login identifier and password.'
      });
    }

    const cleanId = String(identifier).trim().toLowerCase();

    // Query user by email or student roll_no
    const [rows] = await pool.query(
      `SELECT u.*, s.id AS student_id, s.roll_no, s.student_code, s.department, s.current_semester, s.academic_year
       FROM users u
       LEFT JOIN students s ON s.user_id = u.id
       WHERE LOWER(u.email) = ? OR LOWER(s.roll_no) = ? OR (u.role = 'admin' AND ? = 'admin')`,
      [cleanId, cleanId, cleanId]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please verify your email/roll number and password.'
      });
    }

    const user = rows[0];

    // Check account status
    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'This account has been deactivated. Please contact the administrator.'
      });
    }

    // Role check if specific role was selected on frontend
    if (role && user.role !== role) {
      return res.status(403).json({
        success: false,
        roleMismatch: true,
        message: `These credentials belong to a ${user.role} account, not an ${role} account.`
      });
    }

    // Verify Password
    const passwordMatch = await bcrypt.compare(String(password), user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Please verify your email/roll number and password.'
      });
    }

    // Update last login
    await pool.query('UPDATE users SET last_login_at = NOW() WHERE id = ?', [user.id]);

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    // Set secure cookie
    res.cookie('edupay_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    await auditService.logAction({
      actorUserId: user.id,
      actorEmail: user.email,
      actorRole: user.role,
      action: 'USER_LOGIN',
      entity: 'users',
      entityId: user.id,
      ipAddress: req.ip
    });

    res.json({
      success: true,
      token,
      user: {
        id: user.student_id ? `STU-${user.student_id}` : `ADM-${user.id}`,
        userId: user.id,
        studentId: user.student_id || null,
        name: user.full_name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar_url,
        rollNo: user.roll_no || null,
        studentCode: user.student_code || null,
        department: user.department || 'Central Administration',
        semester: user.current_semester || null,
        academicYear: user.academic_year || null
      }
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/register (Student Registration)
 */
async function register(req, res, next) {
  try {
    const { name, rollNo, email, department, semester, password, phone } = req.body;

    if (!name || !rollNo || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, Roll Number, Email, and Password are required.'
      });
    }

    if (/\d/.test(name)) {
      return res.status(400).json({
        success: false,
        message: 'Name must not contain numbers.'
      });
    }

    if (!/^\d+$/.test(String(rollNo).trim())) {
      return res.status(400).json({
        success: false,
        message: 'Roll Number must contain digits only.'
      });
    }

    if (String(password).length <= 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be greater than 6 characters.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanRollNo = rollNo.trim().toUpperCase();

    // Check unique email and rollNo
    const [existing] = await pool.query(
      `SELECT u.email, s.roll_no 
       FROM users u 
       LEFT JOIN students s ON s.user_id = u.id 
       WHERE LOWER(u.email) = ? OR s.roll_no = ?`,
      [cleanEmail, cleanRollNo]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email or roll number is already registered.'
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await withTransaction(async (conn) => {
      // 1. Create User
      const [userRes] = await conn.query(
        `INSERT INTO users (email, password_hash, role, full_name, phone, avatar_url)
         VALUES (?, ?, 'student', ?, ?, 'assets/images/student_female_1.jpg')`,
        [cleanEmail, passwordHash, name.trim(), phone || null]
      );
      const userId = userRes.insertId;

      // 2. Select default course (BTECH-CSE or matched by department)
      const [courses] = await conn.query('SELECT id FROM courses LIMIT 1');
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

      // 4. Create initial fee invoice linked to default structure
      const [structures] = await conn.query('SELECT * FROM fee_structures LIMIT 1');
      const feeStruct = structures[0] || {
        id: 1,
        tuition_fee: 60000,
        hostel_fee: 20000,
        library_fee: 3000,
        exam_fee: 2500,
        technology_fee: 3500,
        sports_fee: 1500,
        total_standard_fee: 90500,
        due_date: '2026-10-30'
      };

      const invoiceNumber = `INV-2024-${String(studentId).padStart(3, '0')}-SEM1`;
      await conn.query(
        `INSERT INTO student_fee_invoices 
         (invoice_number, student_id, fee_structure_id, academic_year, semester, tuition_fee, hostel_fee, library_fee, exam_fee, technology_fee, sports_fee, gross_amount, net_payable, paid_amount, status, due_date)
         VALUES (?, ?, ?, '2024 - 2025', ?, ?, ?, ?, ?, ?, ?, ?, ?, 0.00, 'Pending', ?)`,
        [
          invoiceNumber,
          studentId,
          feeStruct.id,
          semester || '1st Semester',
          feeStruct.tuition_fee,
          feeStruct.hostel_fee,
          feeStruct.library_fee,
          feeStruct.exam_fee,
          feeStruct.technology_fee,
          feeStruct.sports_fee,
          feeStruct.total_standard_fee,
          feeStruct.total_standard_fee,
          feeStruct.due_date || '2026-10-30'
        ]
      );

      return { userId, studentId, studentCode };
    });

    const token = generateToken({
      userId: result.userId,
      email: cleanEmail,
      role: 'student'
    });

    res.status(201).json({
      success: true,
      message: 'Student account registered successfully.',
      token,
      user: {
        id: result.studentCode,
        userId: result.userId,
        studentId: result.studentId,
        name: name.trim(),
        email: cleanEmail,
        rollNo: cleanRollNo,
        role: 'student'
      }
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/auth/logout
 */
async function logout(req, res) {
  res.clearCookie('edupay_token');
  res.json({
    success: true,
    message: 'Signed out successfully.'
  });
}

/**
 * GET /api/auth/me
 */
async function me(req, res, next) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthenticated' });
    }

    const [rows] = await pool.query(
      `SELECT u.id AS user_id, u.email, u.role, u.full_name, u.phone, u.avatar_url,
              s.id AS student_id, s.student_code, s.roll_no, s.department, s.current_semester, s.academic_year
       FROM users u
       LEFT JOIN students s ON s.user_id = u.id
       WHERE u.id = ?`,
      [req.user.userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User record not found.' });
    }

    const u = rows[0];
    res.json({
      success: true,
      user: {
        id: u.student_id ? u.student_code : `ADM-${u.user_id}`,
        userId: u.user_id,
        studentId: u.student_id || null,
        name: u.full_name,
        email: u.email,
        role: u.role,
        phone: u.phone,
        avatar: u.avatar_url,
        rollNo: u.roll_no || null,
        department: u.department || 'Central Administration',
        semester: u.current_semester || null,
        academicYear: u.academic_year || null
      }
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  login,
  register,
  logout,
  me
};
