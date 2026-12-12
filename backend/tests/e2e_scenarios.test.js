const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const { pool } = require('../src/config/db');

const BASE_URL = 'http://localhost:5000';
const TEST_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'osZ8vVkaU6ZJYqZOmS0cXh1g';
const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET || 'rzp_test_whsec_edupay2026';

let studentToken = null;
let studentUser = null;

test.before(async () => {
  // Reset student 1 (Alex Vance) invoice to known balance: net 87,000, paid 62,000, balance 25,000
  await pool.query("UPDATE student_fee_invoices SET penalty_amount = 500.00, net_payable = 87000.00, paid_amount = 62000.00, status = 'Partial' WHERE id = 1");
  await pool.query("DELETE FROM penalties WHERE student_id = 1 AND id > 1");
  // Clean test transactions
  await pool.query("DELETE FROM payments WHERE payment_number LIKE 'TXN-%' AND captured_at > NOW() - INTERVAL 10 MINUTE");
});

test.after(async () => {
  await pool.end();
});

test('Scenario 1: Student login and authorization', async () => {
  const res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: 'alex.student@edupay.edu',
      password: 'student123',
      role: 'student'
    })
  });

  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.ok(data.token);
  assert.equal(data.user.role, 'student');
  assert.equal(data.user.name, 'Alex Vance');

  studentToken = data.token;
  studentUser = data.user;
});

test('Scenario 2 & 3: Opening fee/payment page & displaying correct pending amount', async () => {
  const res = await fetch(`${BASE_URL}/api/student/fees`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);

  const inv = data.currentInvoice;
  assert.ok(inv);
  assert.equal(inv.invoice_number, 'INV-2024-001-SEM6');
  assert.equal(inv.net_payable, 87000);
  assert.equal(inv.paid_amount, 62000);
  assert.equal(inv.outstanding, 25000);
  assert.equal(inv.status, 'Partial');
});

test('Scenario 4 & 5: Clicking Pay Now creates official Razorpay Order', async () => {
  const res = await fetch(`${BASE_URL}/api/payments/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      invoiceId: 1,
      amount: 5000
    })
  });

  assert.equal(res.status, 201);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.match(data.order.orderId, /^order_/);
  assert.equal(data.order.amountInr, 5000);
  assert.equal(data.order.amountPaise, 500000);
  assert.match(data.order.keyId, /^rzp_test_/);
});

test('Scenario 6, 7 & 8: Server-side signature verification & atomic MySQL record', async () => {
  // 1. Create order
  const orderRes = await fetch(`${BASE_URL}/api/payments/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({ invoiceId: 1, amount: 2500 })
  });
  const { order } = await orderRes.json();

  // 2. Generate valid HMAC-SHA256 signature
  const paymentId = 'pay_e2e_' + Date.now();
  const validSignature = crypto
    .createHmac('sha256', TEST_KEY_SECRET)
    .update(`${order.orderId}|${paymentId}`)
    .digest('hex');

  // 3. Verify
  const verifyRes = await fetch(`${BASE_URL}/api/payments/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      invoiceId: 1,
      razorpayOrderId: order.orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: validSignature,
      method: 'Razorpay UPI (student@oksbi)'
    })
  });

  assert.equal(verifyRes.status, 200);
  const verifyData = await verifyRes.json();
  assert.equal(verifyData.success, true);
  assert.ok(verifyData.transaction.paymentNumber);
  assert.ok(verifyData.transaction.receiptNumber);
  assert.equal(verifyData.transaction.invoice.paidAmount, 64500); // 62,000 + 2,500
  assert.equal(verifyData.transaction.invoice.outstanding, 22500);

  // 4. Verify in MySQL directly
  const [dbPayments] = await pool.query(
    'SELECT * FROM payments WHERE gateway_payment_id = ?',
    [paymentId]
  );
  assert.equal(dbPayments.length, 1);
  assert.equal(Number(dbPayments[0].amount), 2500);
  assert.equal(dbPayments[0].gateway_order_id, order.orderId);
  assert.equal(dbPayments[0].status, 'captured');
});

test('Scenario 9: Verified receipt generation and retrieval', async () => {
  const res = await fetch(`${BASE_URL}/api/student/receipts`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.ok(data.receipts.length > 0);

  const latestReceipt = data.receipts[0];
  assert.ok(latestReceipt.id.startsWith('REC-'));
  assert.ok(latestReceipt.amount > 0);
  assert.equal(latestReceipt.studentName, 'Alex Vance');
});

test('Scenario 10 & 11: Failed payment and checkout cancellation handling', async () => {
  // Create order
  const orderRes = await fetch(`${BASE_URL}/api/payments/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({ invoiceId: 1, amount: 1500 })
  });
  const { order } = await orderRes.json();

  // Report checkout dismissed / failed
  const failRes = await fetch(`${BASE_URL}/api/payments/failed`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      orderId: order.orderId,
      errorReason: 'checkout_dismissed',
      errorDescription: 'User dismissed modal without paying'
    })
  });
  assert.equal(failRes.status, 200);

  // Check order status is failed
  const statRes = await fetch(`${BASE_URL}/api/payments/orders/${order.orderId}/status`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  const statData = await statRes.json();
  assert.equal(statData.order.status, 'failed');
});

test('Scenario 12: Invalid or tampered signature is rejected (400)', async () => {
  const orderRes = await fetch(`${BASE_URL}/api/payments/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({ invoiceId: 1, amount: 1000 })
  });
  const { order } = await orderRes.json();

  const verifyRes = await fetch(`${BASE_URL}/api/payments/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      invoiceId: 1,
      razorpayOrderId: order.orderId,
      razorpayPaymentId: 'pay_tamper_' + Date.now(),
      razorpaySignature: 'completely_tampered_signature_1234567890abcdef',
      method: 'Tampered Card'
    })
  });

  assert.equal(verifyRes.status, 400);
  const data = await verifyRes.json();
  assert.match(data.message, /signature verification failed/i);
});

test('Scenario 13: Overpayment amount is blocked by server validation', async () => {
  const res = await fetch(`${BASE_URL}/api/payments/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      invoiceId: 1,
      amount: 999999
    })
  });

  assert.equal(res.status, 400);
  const data = await res.json();
  assert.match(data.message, /exceeds remaining outstanding balance/i);
});

test('Scenario 14: Unauthorized access to another student invoice is rejected (403)', async () => {
  // Alex Vance (student 1) attempting to pay Devraj Patel's invoice (invoice 5)
  const res = await fetch(`${BASE_URL}/api/payments/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      invoiceId: 5,
      amount: 1000
    })
  });

  assert.equal(res.status, 403);
  const data = await res.json();
  assert.match(data.message, /not found or does not belong to your student account/i);
});

test('Scenario 15: Duplicate verification request is idempotent', async () => {
  const orderRes = await fetch(`${BASE_URL}/api/payments/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({ invoiceId: 1, amount: 1000 })
  });
  const { order } = await orderRes.json();

  const paymentId = 'pay_duptest_' + Date.now();
  const validSig = crypto
    .createHmac('sha256', TEST_KEY_SECRET)
    .update(`${order.orderId}|${paymentId}`)
    .digest('hex');

  // First submit
  const res1 = await fetch(`${BASE_URL}/api/payments/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${studentToken}` },
    body: JSON.stringify({
      invoiceId: 1,
      razorpayOrderId: order.orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: validSig
    })
  });
  assert.equal(res1.status, 200);

  // Duplicate submit
  const res2 = await fetch(`${BASE_URL}/api/payments/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${studentToken}` },
    body: JSON.stringify({
      invoiceId: 1,
      razorpayOrderId: order.orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: validSig
    })
  });
  assert.equal(res2.status, 200);
  const data2 = await res2.json();
  assert.equal(data2.transaction.alreadyProcessed, true);
});

test('Scenario 16: Duplicate webhook delivery is idempotent', async () => {
  const eventId = 'evt_test_e2e_' + Date.now();
  const payload = {
    entity: 'event',
    id: eventId,
    event: 'payment.captured',
    payload: {
      payment: {
        entity: {
          id: 'pay_evt_dup_' + Date.now(),
          amount: 50000,
          currency: 'INR',
          status: 'captured',
          order_id: 'order_nonexistent'
        }
      }
    }
  };

  const rawBody = JSON.stringify(payload);
  const sig = crypto.createHmac('sha256', WEBHOOK_SECRET).update(rawBody).digest('hex');

  const res1 = await fetch(`${BASE_URL}/api/webhooks/razorpay`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-razorpay-signature': sig },
    body: rawBody
  });
  assert.equal(res1.status, 200);
  const d1 = await res1.json();
  assert.equal(d1.status, 'ok');

  // Duplicate
  const res2 = await fetch(`${BASE_URL}/api/webhooks/razorpay`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-razorpay-signature': sig },
    body: rawBody
  });
  assert.equal(res2.status, 200);
  const d2 = await res2.json();
  assert.equal(d2.status, 'duplicate_ignored');
});

test('Scenario 21: QR code generation and status inspection', async () => {
  const res = await fetch(`${BASE_URL}/api/payments/qr/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${studentToken}`
    },
    body: JSON.stringify({
      invoiceId: 1,
      amount: 2000,
      purpose: 'Tuition Fee Clearance'
    })
  });

  assert.equal(res.status, 201);
  const data = await res.json();
  assert.equal(data.success, true);
  assert.ok(data.qr.qrCodeId);
  assert.ok(data.qr.qrImageData.startsWith('data:image/png;base64,'));

  // Inspect QR status
  const statRes = await fetch(`${BASE_URL}/api/payments/qr/${data.qr.qrCodeId}/status`, {
    headers: { 'Authorization': `Bearer ${studentToken}` }
  });
  assert.equal(statRes.status, 200);
  const statData = await statRes.json();
  assert.equal(statData.qr.status, 'active');
  assert.equal(statData.qr.payableAmount, 2000);
});

test('Scenario 22: Regression check for Admin portal and reports', async () => {
  const adminLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      identifier: 'admin@edupay.edu',
      password: 'admin123',
      role: 'admin'
    })
  });
  assert.equal(adminLoginRes.status, 200);
  const { token: adminToken } = await adminLoginRes.json();

  const reportRes = await fetch(`${BASE_URL}/api/admin/reports/collections`, {
    headers: { 'Authorization': `Bearer ${adminToken}` }
  });
  assert.equal(reportRes.status, 200);
  const reportData = await reportRes.json();
  assert.equal(reportData.success, true);
  assert.ok(reportData.report.departments.length > 0);
  assert.ok(Number(reportData.report.summary.total_students) >= 5);
});
