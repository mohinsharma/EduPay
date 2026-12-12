const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const app = require('../src/app');
const { pool } = require('../src/config/db');

let server;
let baseUrl;

test.before(async () => {
  // Reset invoice 1 to baseline 62,000 so test runs are deterministic
  await pool.query("UPDATE student_fee_invoices SET penalty_amount = 500.00, net_payable = 87000.00, paid_amount = 62000.00, status = 'Partial' WHERE id = 1");
  await pool.query("DELETE FROM penalties WHERE student_id = 1 AND id > 1");
  await pool.query("DELETE FROM payments WHERE payment_number LIKE 'TXN-%' AND captured_at > NOW() - INTERVAL 1 HOUR");
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const port = server.address().port;
      baseUrl = `http://localhost:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await pool.end();
});

test('Integration: GET /health returns DB connected', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.status, 'ok');
  assert.equal(data.database.success, true);
  assert.equal(data.database.db, 'edupay');
});

test('Integration: Unauthenticated access to /api/student/dashboard returns 401', async () => {
  const res = await fetch(`${baseUrl}/api/student/dashboard`);
  assert.equal(res.status, 401);
  const data = await res.json();
  assert.equal(data.success, false);
});

test('Integration: Login as student and view authoritative dashboard', async () => {
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: 'alex.student@edupay.edu',
      password: 'student123',
      role: 'student'
    })
  });

  assert.equal(loginRes.status, 200);
  const loginData = await loginRes.json();
  assert.equal(loginData.success, true);
  assert.ok(loginData.token);
  assert.equal(loginData.user.role, 'student');

  const studentToken = loginData.token;

  // View dashboard with token
  const dashRes = await fetch(`${baseUrl}/api/student/dashboard`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  assert.equal(dashRes.status, 200);
  const dashData = await dashRes.json();
  assert.equal(dashData.success, true);
  assert.equal(dashData.student.name, 'Alex Vance');
  assert.equal(dashData.metrics.paidAmount, 62000);
  assert.equal(dashData.metrics.pendingAmount, 25000);
});

test('Integration: Student cannot access Admin endpoints (RBAC 403)', async () => {
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: 'alex.student@edupay.edu',
      password: 'student123',
      role: 'student'
    })
  });
  const { token: studentToken } = await loginRes.json();

  const adminDashRes = await fetch(`${baseUrl}/api/admin/dashboard`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  assert.equal(adminDashRes.status, 403);
  const errData = await adminDashRes.json();
  assert.match(errData.message, /Forbidden.*admin/i);
});

test('Integration: Admin login and dashboard stats', async () => {
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: 'admin@edupay.edu',
      password: 'admin123',
      role: 'admin'
    })
  });
  assert.equal(loginRes.status, 200);
  const { token: adminToken } = await loginRes.json();

  const adminDashRes = await fetch(`${baseUrl}/api/admin/dashboard`, {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  assert.equal(adminDashRes.status, 200);
  const dashData = await adminDashRes.json();
  assert.equal(dashData.success, true);
  assert.ok(dashData.stats.totalStudents >= 5);
  assert.ok(dashData.stats.totalCollected > 0);
});

test('Integration: Complete End-to-End Razorpay Payment Flow with Real Cryptographic Signature', async () => {
  // 1. Student Login
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: 'alex.student@edupay.edu',
      password: 'student123',
      role: 'student'
    })
  });
  const { token: studentToken } = await loginRes.json();

  // 2. Fetch Invoices
  const feesRes = await fetch(`${baseUrl}/api/student/fees`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  const feesData = await feesRes.json();
  const invoiceId = feesData.currentInvoice.id;
  const initialPaid = feesData.currentInvoice.paid_amount;

  // 3. Create Payment Order for ₹1,000 via official Razorpay Test API
  const orderRes = await fetch(`${baseUrl}/api/payments/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      invoiceId,
      amount: 1000
    })
  });

  assert.equal(orderRes.status, 201);
  const orderData = await orderRes.json();
  assert.equal(orderData.success, true);
  const { orderId } = orderData.order;
  assert.match(orderId, /^order_/);

  // 4a. Tampered Signature Must Fail Verification (Security Requirement)
  const paymentId = 'pay_integ_' + Date.now();
  const tamperedSigRes = await fetch(`${baseUrl}/api/payments/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      invoiceId,
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: 'tampered_invalid_signature_hex_0000000000000000',
      method: 'Razorpay Test Card'
    })
  });
  assert.equal(tamperedSigRes.status, 400);

  // 4b. Valid Razorpay HMAC-SHA256 Signature Verification
  const validSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const verifyRes = await fetch(`${baseUrl}/api/payments/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      invoiceId,
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: validSignature,
      method: 'Razorpay Test Card'
    })
  });

  assert.equal(verifyRes.status, 200);
  const verifyData = await verifyRes.json();
  assert.equal(verifyData.success, true);
  assert.ok(verifyData.transaction.paymentNumber);
  assert.ok(verifyData.transaction.receiptNumber);
  assert.equal(verifyData.transaction.invoice.paidAmount, initialPaid + 1000);

  // 5. Duplicate Submission is Idempotent
  const duplicateRes = await fetch(`${baseUrl}/api/payments/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      invoiceId,
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: validSignature
    })
  });
  assert.equal(duplicateRes.status, 200);
  const duplicateData = await duplicateRes.json();
  assert.equal(duplicateData.transaction.alreadyProcessed, true);
});

test('Integration: Order status endpoint reflects paid state', async () => {
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: 'alex.student@edupay.edu',
      password: 'student123',
      role: 'student'
    })
  });
  const { token: studentToken } = await loginRes.json();

  // Create an order
  const orderRes = await fetch(`${baseUrl}/api/payments/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({ invoiceId: 1, amount: 500 })
  });
  const { order } = await orderRes.json();

  // Query order status
  const statRes = await fetch(`${baseUrl}/api/payments/orders/${order.orderId}/status`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  assert.equal(statRes.status, 200);
  const statData = await statRes.json();
  assert.equal(statData.success, true);
  assert.equal(statData.order.status, 'created');
  assert.equal(statData.order.amountInr, 500);
});

test('Integration: Payment failure recording endpoint', async () => {
  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: 'alex.student@edupay.edu',
      password: 'student123',
      role: 'student'
    })
  });
  const { token: studentToken } = await loginRes.json();

  // Create an order
  const orderRes = await fetch(`${baseUrl}/api/payments/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({ invoiceId: 1, amount: 500 })
  });
  const { order } = await orderRes.json();

  // Report failure
  const failRes = await fetch(`${baseUrl}/api/payments/failed`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      orderId: order.orderId,
      errorCode: 'BAD_REQUEST_ERROR',
      errorDescription: 'Payment was cancelled at 3D Secure step'
    })
  });
  assert.equal(failRes.status, 200);

  // Status should be updated to 'failed'
  const statRes = await fetch(`${baseUrl}/api/payments/orders/${order.orderId}/status`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  const statData = await statRes.json();
  assert.equal(statData.order.status, 'failed');
});
