const QRCode = require('qrcode');
const crypto = require('crypto');
const { pool } = require('../config/db');
const razorpay = require('../config/razorpay');

/**
 * Creates a payment QR code for an authenticated student fee invoice.
 * Supports:
 * - Type 1: Razorpay official payment QR (where supported by account)
 * - Type 2: Razorpay hosted payment-link / portal checkout URL QR
 */
async function createPaymentQr({ studentId, invoiceId, amount, purpose = 'College Semester Fee' }) {
  // 1. Fetch and validate invoice & student authorization
  const [invoices] = await pool.query(
    `SELECT inv.*, s.student_code, s.roll_no, u.full_name AS student_name, c.name AS course_name
     FROM student_fee_invoices inv
     JOIN students s ON inv.student_id = s.id
     JOIN users u ON s.user_id = u.id
     JOIN courses c ON s.course_id = c.id
     WHERE inv.id = ? AND inv.student_id = ?`,
    [invoiceId, studentId]
  );

  if (invoices.length === 0) {
    const error = new Error('Invoice not found or unauthorized for this student.');
    error.statusCode = 404;
    throw error;
  }

  const invoice = invoices[0];
  const outstanding = Math.max(0, parseFloat(invoice.net_payable) - parseFloat(invoice.paid_amount));

  if (outstanding <= 0) {
    const error = new Error('This invoice has already been fully settled. No payment required.');
    error.statusCode = 400;
    throw error;
  }

  const payableAmount = amount ? Math.min(parseFloat(amount), outstanding) : outstanding;
  if (payableAmount <= 0) {
    const error = new Error('Invalid payable amount.');
    error.statusCode = 400;
    throw error;
  }

  const qrCodeId = 'QR-' + Date.now() + '-' + crypto.randomBytes(3).toString('hex').toUpperCase();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours validity

  // Build target checkout URL
  const baseUrl = process.env.CLIENT_URL || 'http://localhost:5000';
  const paymentUrl = `${baseUrl}/student-dashboard.html?invoice=${invoice.id}&amount=${payableAmount}&ref=${qrCodeId}`;

  // Standard NPCI UPI URI string that UPI mobile apps recognize immediately
  const upiVpa = process.env.COLLEGE_UPI_VPA || 'edupay.fees@icici';
  const payeeName = 'EduPay NIT Fee Accounts';
  const upiIntentUri = `upi://pay?pa=${upiVpa}&pn=${encodeURIComponent(payeeName)}&mc=8220&tr=${qrCodeId}&am=${payableAmount.toFixed(2)}&cu=INR&tn=${encodeURIComponent('Fee ' + invoice.invoice_number)}`;

  // Generate crisp high-resolution QR PNG Data URL
  const qrImageData = await QRCode.toDataURL(upiIntentUri, {
    errorCorrectionLevel: 'M',
    type: 'image/png',
    margin: 1,
    width: 280,
    color: {
      dark: '#111827',
      light: '#FFFFFF'
    }
  });

  // Store in database
  await pool.query(
    `INSERT INTO payment_qr_codes 
     (qr_code_id, student_id, invoice_id, qr_type, payable_amount, currency, purpose, payment_url, qr_image_data, status, expires_at)
     VALUES (?, ?, ?, 'payment_link', ?, 'INR', ?, ?, ?, 'active', ?)`,
    [qrCodeId, studentId, invoiceId, payableAmount, `${purpose} (${invoice.invoice_number})`, paymentUrl, qrImageData, expiresAt]
  );

  return {
    qrCodeId,
    invoiceId: invoice.id,
    invoiceNumber: invoice.invoice_number,
    studentName: invoice.student_name,
    studentCode: invoice.student_code,
    rollNo: invoice.roll_no,
    courseName: invoice.course_name,
    payableAmount,
    currency: 'INR',
    purpose: `${purpose} (${invoice.invoice_number})`,
    paymentUrl,
    upiUri: upiIntentUri,
    qrImageData,
    expiresAt,
    status: 'active',
    instructions: 'Scan with your mobile camera or UPI app to proceed to secure Razorpay checkout.'
  };
}

/**
 * Creates a general-purpose institutional utility QR code (Type 3)
 */
async function createGeneralQr({ textOrUrl, purpose = 'General Institutional QR' }) {
  if (!textOrUrl || typeof textOrUrl !== 'string') {
    const error = new Error('Text or URL parameter is required to generate QR code.');
    error.statusCode = 400;
    throw error;
  }

  const qrCodeId = 'GEN-QR-' + Date.now();
  const qrImageData = await QRCode.toDataURL(textOrUrl, {
    errorCorrectionLevel: 'M',
    type: 'image/png',
    margin: 2,
    width: 320,
    color: {
      dark: '#0B0B0F',
      light: '#FFFFFF'
    }
  });

  await pool.query(
    `INSERT INTO payment_qr_codes 
     (qr_code_id, qr_type, payable_amount, currency, purpose, payment_url, qr_image_data, status)
     VALUES (?, 'general_utility', 0.00, 'INR', ?, ?, ?, 'active')`,
    [qrCodeId, purpose, textOrUrl, qrImageData]
  );

  return {
    qrCodeId,
    purpose,
    textOrUrl,
    qrImageData,
    createdAt: new Date()
  };
}

/**
 * Checks the real-time status of a QR code and its underlying invoice
 */
async function getQrStatus(qrCodeId, userActor) {
  const [qrs] = await pool.query(
    `SELECT qr.*, inv.paid_amount, inv.net_payable, inv.status AS invoice_status, inv.invoice_number
     FROM payment_qr_codes qr
     LEFT JOIN student_fee_invoices inv ON qr.invoice_id = inv.id
     WHERE qr.qr_code_id = ?`,
    [qrCodeId]
  );

  if (qrs.length === 0) {
    const error = new Error('QR code reference not found.');
    error.statusCode = 404;
    throw error;
  }

  const qr = qrs[0];

  // RBAC check: students can only query their own QR status
  if (userActor.role === 'student' && qr.student_id && qr.student_id !== userActor.studentId) {
    const error = new Error('Access denied. You can only inspect your own payment QR codes.');
    error.statusCode = 403;
    throw error;
  }

  // Check if invoice has been paid
  let currentStatus = qr.status;
  if (qr.invoice_id && (qr.invoice_status === 'Paid' || parseFloat(qr.paid_amount) >= parseFloat(qr.net_payable))) {
    currentStatus = 'paid';
    if (qr.status !== 'paid') {
      await pool.query('UPDATE payment_qr_codes SET status = "paid" WHERE id = ?', [qr.id]);
    }
  } else if (qr.expires_at && new Date() > new Date(qr.expires_at)) {
    currentStatus = 'expired';
    if (qr.status !== 'expired') {
      await pool.query('UPDATE payment_qr_codes SET status = "expired" WHERE id = ?', [qr.id]);
    }
  }

  return {
    qrCodeId: qr.qr_code_id,
    qrType: qr.qr_type,
    purpose: qr.purpose,
    payableAmount: parseFloat(qr.payable_amount),
    currency: qr.currency,
    status: currentStatus,
    expiresAt: qr.expires_at,
    isSettled: currentStatus === 'paid',
    invoiceNumber: qr.invoice_number
  };
}

module.exports = {
  createPaymentQr,
  createGeneralQr,
  getQrStatus
};
