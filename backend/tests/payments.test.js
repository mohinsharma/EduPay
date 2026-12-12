const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const { pool } = require('../src/config/db');
const razorpay = require('../src/config/razorpay');
const paymentService = require('../src/services/paymentService');

test.before(async () => {
  await pool.query("UPDATE student_fee_invoices SET paid_amount = 62000.00, status = 'Partial' WHERE id = 1");
});

test.after(async () => {
  await pool.end();
});

test('Payments: HMAC-SHA256 Cryptographic Signature Verification', () => {
  const orderId = 'order_test_' + Date.now();
  const paymentId = 'pay_test_' + Date.now();
  const secret = process.env.RAZORPAY_KEY_SECRET;

  const validSig = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const isValid = razorpay.verifyPaymentSignature({
    orderId,
    paymentId,
    signature: validSig
  });
  assert.equal(isValid, true, 'Valid HMAC-SHA256 signature must be verified');

  const isInvalid = razorpay.verifyPaymentSignature({
    orderId,
    paymentId,
    signature: 'bad_tampered_signature_hex_value_1234567890abcdef'
  });
  assert.equal(isInvalid, false, 'Tampered signature must be rejected');

  const isMismatchedOrder = razorpay.verifyPaymentSignature({
    orderId: 'order_different_99999',
    paymentId,
    signature: validSig
  });
  assert.equal(isMismatchedOrder, false, 'Mismatched orderId must be rejected');
});

test('Payments: Webhook Signature Verification against raw request body', () => {
  const rawBody = JSON.stringify({ event: 'payment.captured', id: 'evt_test_123' });
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

  const validSig = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');

  const isValid = razorpay.verifyWebhookSignature({
    rawBody,
    signature: validSig
  });
  assert.equal(isValid, true, 'Webhook HMAC-SHA256 signature must match raw body');

  const isTampered = razorpay.verifyWebhookSignature({
    rawBody: rawBody + 'tampered',
    signature: validSig
  });
  assert.equal(isTampered, false, 'Tampered webhook payload must be rejected');
});

test('Payments: Overpayment Guard Blocks Excessive Amount', async () => {
  // Alex Vance (student 1) has remaining balance of 25,000 on invoice 1
  await assert.rejects(
    async () => {
      await paymentService.createPaymentOrder({
        studentId: 1,
        invoiceId: 1,
        amountRequested: 9999999, // Exceeds balance
        userActor: { userId: 2, role: 'student' }
      });
    },
    /exceeds remaining outstanding balance/i
  );
});

test('Payments: Settled Invoice Blocks Order Creation', async () => {
  // Priya Sharma (student 2) has invoice 2 with 0 outstanding balance
  await assert.rejects(
    async () => {
      await paymentService.createPaymentOrder({
        studentId: 2,
        invoiceId: 2,
        amountRequested: 1000,
        userActor: { userId: 3, role: 'student' }
      });
    },
    /already been fully settled/i
  );
});

test('Payments: Unauthorized Access to Another Student Invoice is Blocked', async () => {
  // Student 1 trying to create an order for Student 2's invoice (invoice 2)
  await assert.rejects(
    async () => {
      await paymentService.createPaymentOrder({
        studentId: 1,
        invoiceId: 2,
        amountRequested: 1000,
        userActor: { userId: 2, role: 'student' }
      });
    },
    /does not belong to your student account/i
  );
});

test('Payments: Official Order Creation generates valid Razorpay order ID', async () => {
  const order = await paymentService.createPaymentOrder({
    studentId: 1,
    invoiceId: 1,
    amountRequested: 5000,
    userActor: { userId: 2, role: 'student' }
  });

  assert.ok(order.orderId);
  assert.match(order.orderId, /^order_/);
  assert.equal(order.amountInr, 5000);
  assert.equal(order.amountPaise, 500000);
  assert.equal(order.currency, 'INR');
  assert.match(order.keyId, /^rzp_test_/);
});
