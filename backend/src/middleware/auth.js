const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'edupay_super_secure_jwt_secret_key_minimum_32_characters_long_2026';

/**
 * Extracts and verifies JWT from Bearer header or cookie.
 */
async function authenticateToken(req, res, next) {
  let token = null;

  const authHeader = req.headers['authorization'];
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.headers.cookie) {
    // Basic cookie parsing
    const match = req.headers.cookie.match(/edupay_token=([^;]+)/);
    if (match) token = match[1];
  }

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    // Verify user is still active in database
    const [rows] = await pool.query(
      `SELECT u.id, u.email, u.role, u.full_name, u.is_active, s.id AS student_id, s.roll_no, s.department
       FROM users u
       LEFT JOIN students s ON s.user_id = u.id
       WHERE u.id = ? AND u.is_active = TRUE`,
      [decoded.userId]
    );

    if (rows.length === 0) {
      req.user = null;
      return next();
    }

    const u = rows[0];
    req.user = {
      userId: u.id,
      email: u.email,
      role: u.role,
      name: u.full_name,
      studentId: u.student_id || null,
      rollNo: u.roll_no || null,
      department: u.department || null
    };

    next();
  } catch (err) {
    req.user = null;
    next();
  }
}

/**
 * Ensures request has an authenticated user.
 */
function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please sign in.'
    });
  }
  next;
  next();
}

/**
 * Enforces specific role(s), e.g. requireRole('admin')
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in.'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden. This action requires one of the following roles: ${roles.join(', ')}.`
      });
    }

    next();
  };
}

/**
 * Simple in-memory rate limiter for auth routes (brute-force prevention).
 */
const rateLimitMap = new Map();
function rateLimit({ windowMs = 15 * 60 * 1000, max = 20, message = 'Too many requests. Please try again later.' }) {
  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress || 'unknown-ip';
    const key = `${ip}:${req.path}`;
    const now = Date.now();

    const record = rateLimitMap.get(key) || { count: 0, resetTime: now + windowMs };

    if (now > record.resetTime) {
      record.count = 1;
      record.resetTime = now + windowMs;
    } else {
      record.count += 1;
    }

    rateLimitMap.set(key, record);

    if (record.count > max) {
      return res.status(429).json({
        success: false,
        message
      });
    }

    next();
  };
}

module.exports = {
  authenticateToken,
  requireAuth,
  requireRole,
  rateLimit
};
