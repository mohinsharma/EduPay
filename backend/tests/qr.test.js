const test = require('node:test');
const assert = require('node:assert/strict');
const qrService = require('../src/services/qrService');
const { pool } = require('../src/config/db');

test.before(async () => {
  await pool.query("UPDATE student_fee_invoices SET paid_amount = 62000.00, status = 'Partial' WHERE id = 1");
});

test.after(async () => {
  await pool.end();
});

test('QR Service: Generates valid payment QR code for student invoice', async () => {
  const qr = await qrService.createPaymentQr({
    studentId: 1, // Alex Vance
    invoiceId: 1,
    amount: 5000,
    purpose: 'Semester 6 Examination & Tuition'
  });

  assert.ok(qr.qrCodeId.startsWith('QR-'));
  assert.equal(qr.payableAmount, 5000);
  assert.equal(qr.currency, 'INR');
  assert.equal(qr.status, 'active');
  assert.ok(qr.qrImageData.startsWith('data:image/png;base64,'));
  assert.ok(qr.paymentUrl.includes('ref='));
});

test('QR Service: Rejects QR creation on settled invoice', async () => {
  // Student 2 (Priya Sharma, invoice 2 is fully settled)
  await assert.rejects(
    async () => {
      await qrService.createPaymentQr({
        studentId: 2,
        invoiceId: 2,
        amount: 1000
      });
    },
    /already been fully settled/i
  );
});

test('QR Service: Inspects QR status with RBAC checks', async () => {
  const qr = await qrService.createPaymentQr({
    studentId: 1,
    invoiceId: 1,
    amount: 2500
  });

  // Allowed: student owner
  const statusSelf = await qrService.getQrStatus(qr.qrCodeId, { role: 'student', studentId: 1 });
  assert.equal(statusSelf.qrCodeId, qr.qrCodeId);
  assert.equal(statusSelf.status, 'active');
  assert.equal(statusSelf.isSettled, false);

  // Allowed: admin
  const statusAdmin = await qrService.getQrStatus(qr.qrCodeId, { role: 'admin', userId: 1 });
  assert.equal(statusAdmin.qrCodeId, qr.qrCodeId);

  // Rejected: another student (studentId: 2)
  await assert.rejects(
    async () => {
      await qrService.getQrStatus(qr.qrCodeId, { role: 'student', studentId: 2 });
    },
    /Access denied/i
  );
});

test('QR Service: Creates general-purpose institutional utility QR', async () => {
  const genQr = await qrService.createGeneralQr({
    textOrUrl: 'https://edupay.college.edu/admissions/2026',
    purpose: '2026 Admissions Prospectus'
  });

  assert.ok(genQr.qrCodeId.startsWith('GEN-QR-'));
  assert.ok(genQr.qrImageData.startsWith('data:image/png;base64,'));
  assert.equal(genQr.purpose, '2026 Admissions Prospectus');
});
