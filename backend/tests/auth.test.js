const test = require('node:test');
const assert = require('node:assert/strict');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../src/config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'edupay_super_secure_jwt_secret_key_minimum_32_characters_long_2026';

test.after(() => {
  pool.end();
});

test('Auth: User Password Verification with bcrypt', async () => {
  const [rows] = await pool.query("SELECT * FROM users WHERE email = 'alex.student@edupay.edu'");
  assert.equal(rows.length, 1);
  const alex = rows[0];

  const matchCorrect = await bcrypt.compare('student123', alex.password_hash);
  assert.equal(matchCorrect, true, 'Valid password student123 should match bcrypt hash');

  const matchIncorrect = await bcrypt.compare('wrongpwd', alex.password_hash);
  assert.equal(matchIncorrect, false, 'Invalid password should be rejected');
});

test('Auth: Admin Credentials Verification', async () => {
  const [rows] = await pool.query("SELECT * FROM users WHERE email = 'admin@edupay.edu'");
  assert.equal(rows.length, 1);
  const admin = rows[0];

  assert.equal(admin.role, 'admin');
  const matchAdmin = await bcrypt.compare('admin123', admin.password_hash);
  assert.equal(matchAdmin, true, 'Admin password admin123 should match bcrypt hash');
});

test('Auth: JWT Token Generation and Decoding', () => {
  const payload = { userId: 1, email: 'admin@edupay.edu', role: 'admin' };
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
  assert.ok(token);

  const decoded = jwt.verify(token, JWT_SECRET);
  assert.equal(decoded.userId, 1);
  assert.equal(decoded.role, 'admin');
});
