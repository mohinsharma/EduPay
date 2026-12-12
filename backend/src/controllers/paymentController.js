const paymentService = require('../services/paymentService');
const qrService = require('../services/qrService');
const { pool } = require('../config/db');

/**
 * POST /api/payments/orders
 * Creates an authoritative Razorpay order for student fee payment.
 */
async function createOrder(req, res, next) {
  try {
    const studentId = req.user.studentId;
    if (!studentId) {
      return res.status(403).json({ success: false, message: 'Only enrolled students can initiate fee payment orders.' });
    }

    const { invoiceId, amount } = req.body;

    if (!invoiceId) {
      return res.status(400).json({ success: false, message: 'invoiceId is required.' });
    }

    const orderData = await paymentService.createPaymentOrder({
      studentId,
      invoiceId: parseInt(invoiceId, 10),
      amountRequested: amount !== undefined ? parseFloat(amount) : undefined,
      userActor: req.user
    });

    res.status(201).json({
      success: true,
      message: 'Payment order created successfully.',
      order: orderData
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/payments/verify
 * Cryptographically verifies Razorpay Checkout response and credits fee ledger.
 */
async function verifyPayment(req, res, next) {
  try {
    const studentId = req.user.studentId;
    if (!studentId) {
      return res.status(403).json({ success: false, message: 'Only enrolled students can verify fee payments.' });
    }

    const {
      invoiceId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      method,
      reference
    } = req.body;

    const result = await paymentService.verifyAndCapturePayment({
      studentId,
      invoiceId: invoiceId ? parseInt(invoiceId, 10) : undefined,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      method: method || 'Razorpay Online Checkout',
      clientReference: reference || null,
      userActor: req.user,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.json({
      success: true,
      message: 'Payment verified and credited to fee ledger.',
      transaction: result
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/payments/failed
 * Records a failed payment or cancelled checkout attempt.
 */
async function reportFailedPayment(req, res, next) {
  try {
    const studentId = req.user.studentId;
    if (!studentId) {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    const { orderId, paymentId, errorCode, errorDescription, errorReason } = req.body;
    const result = await paymentService.recordPaymentFailure({
      studentId,
      orderId,
      paymentId,
      errorCode,
      errorDescription,
      errorReason,
      userActor: req.user,
      ipAddress: req.ip
    });

    res.json({ success: true, message: 'Payment failure recorded.', result });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/payments/orders/:orderId/status
 * Fetches the status of a payment order.
 */
async function getOrderStatus(req, res, next) {
  try {
    const studentId = req.user.studentId;
    if (!studentId) {
      return res.status(403).json({ success: false, message: 'Unauthorized.' });
    }

    const { orderId } = req.params;
    const orderData = await paymentService.getOrderStatus(orderId, studentId);

    res.json({
      success: true,
      order: orderData
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/payments/:id/status
 */
async function getPaymentStatus(req, res, next) {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      `SELECT p.*, r.receipt_number, inv.invoice_number, inv.semester
       FROM payments p
       JOIN student_fee_invoices inv ON p.invoice_id = inv.id
       LEFT JOIN receipts r ON r.payment_id = p.id
       WHERE p.id = ? OR p.payment_number = ? OR p.gateway_payment_id = ?`,
      [id, id, id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }

    const p = rows[0];

    // Authorization: student can only view their own payment
    if (req.user.role === 'student' && p.student_id !== req.user.studentId) {
      return res.status(403).json({ success: false, message: 'Forbidden: You cannot access other students payments.' });
    }

    res.json({
      success: true,
      payment: {
        id: p.payment_number,
        amount: Number(p.amount),
        status: p.status,
        method: p.method,
        reference: p.reference_number,
        receiptNumber: p.receipt_number,
        capturedAt: p.captured_at
      }
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/payments/qr/create
 * Creates a payment QR code for an authenticated student fee invoice.
 */
async function createQr(req, res, next) {
  try {
    const studentId = req.user.studentId;
    if (!studentId) {
      return res.status(403).json({ success: false, message: 'Only enrolled students can generate payment QR codes.' });
    }

    const { invoiceId, amount, purpose } = req.body;
    if (!invoiceId) {
      return res.status(400).json({ success: false, message: 'invoiceId is required.' });
    }

    const qrData = await qrService.createPaymentQr({
      studentId,
      invoiceId: parseInt(invoiceId, 10),
      amount: amount ? parseFloat(amount) : undefined,
      purpose
    });

    res.status(201).json({
      success: true,
      message: 'Payment QR code generated successfully.',
      qr: qrData
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/payments/qr/:qrId/status
 * Polling/inspection endpoint to check if QR-associated fee has been settled.
 */
async function getQrStatus(req, res, next) {
  try {
    const { qrId } = req.params;
    const statusData = await qrService.getQrStatus(qrId, req.user);

    res.json({
      success: true,
      qr: statusData
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/payments/qr/general
 * Admin utility to create general institutional QR codes.
 */
async function createGeneralQr(req, res, next) {
  try {
    const { textOrUrl, purpose } = req.body;
    const qrData = await qrService.createGeneralQr({ textOrUrl, purpose });

    res.status(201).json({
      success: true,
      message: 'General QR code generated.',
      qr: qrData
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createOrder,
  verifyPayment,
  reportFailedPayment,
  getOrderStatus,
  getPaymentStatus,
  createQr,
  getQrStatus,
  createGeneralQr
};
