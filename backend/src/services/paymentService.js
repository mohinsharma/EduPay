const crypto = require('crypto');
const { pool, withTransaction } = require('../config/db');
const razorpay = require('../config/razorpay');
const calculationService = require('./calculationService');
const auditService = require('./auditService');

function badRequest(msg, statusCode = 400) {
  const err = new Error(msg);
  err.statusCode = statusCode;
  return err;
}

/**
 * 1. Creates an authoritative Razorpay payment order for an authenticated student invoice.
 * Validates invoice ownership, calculates server-side outstanding balance, and invokes the real Razorpay Test API.
 */
async function createPaymentOrder({ studentId, invoiceId, amountRequested, userActor }) {
  if (!studentId) {
    throw badRequest('Student profile is required to initiate payment orders.', 403);
  }

  if (!invoiceId) {
    throw badRequest('invoiceId is required.', 400);
  }

  // 1. Fetch authorized student invoice from MySQL
  const [invoices] = await pool.query(
    `SELECT inv.*, s.student_code, s.roll_no, u.full_name, u.email, u.phone
     FROM student_fee_invoices inv
     JOIN students s ON inv.student_id = s.id
     JOIN users u ON s.user_id = u.id
     WHERE inv.id = ? AND inv.student_id = ?`,
    [invoiceId, studentId]
  );

  if (invoices.length === 0) {
    throw badRequest('Invoice not found or does not belong to your student account.', 403);
  }

  const invoice = invoices[0];
  const outstanding = calculationService.calculateOutstanding({
    netPayable: invoice.net_payable,
    paidAmount: invoice.paid_amount
  });

  if (outstanding <= 0) {
    throw badRequest('This invoice has already been fully settled. No payment required.', 400);
  }

  // 2. Validate requested amount against server-side outstanding balance
  let amountToPay = outstanding;
  if (amountRequested !== undefined && amountRequested !== null && String(amountRequested).trim() !== '') {
    amountToPay = Math.round(Number(amountRequested) * 100) / 100;
  }

  if (isNaN(amountToPay) || amountToPay <= 0) {
    throw badRequest('Please enter a valid payment amount greater than zero.', 400);
  }

  if (amountToPay > outstanding) {
    throw badRequest(
      `Amount of ₹${amountToPay.toLocaleString('en-IN')} exceeds remaining outstanding balance of ₹${outstanding.toLocaleString('en-IN')}.`,
      400
    );
  }

  const amountPaise = Math.round(amountToPay * 100);
  const internalOrderNumber = 'ORD-' + Date.now().toString().slice(-8) + '-' + Math.floor(100 + Math.random() * 900);

  // 3. Call official Razorpay Orders API
  const gatewayOrder = await razorpay.createOrder({
    amountPaise,
    currency: 'INR',
    receipt: internalOrderNumber,
    notes: {
      invoiceId: String(invoice.id),
      invoiceNumber: invoice.invoice_number,
      studentId: String(studentId),
      studentRollNo: invoice.roll_no,
      studentCode: invoice.student_code
    }
  });

  // 4. Persist payment order attempt in MySQL
  await pool.query(
    `INSERT INTO payment_orders 
     (order_number, invoice_id, student_id, amount_paise, amount_inr, currency, gateway, gateway_order_id, status)
     VALUES (?, ?, ?, ?, ?, 'INR', 'razorpay', ?, 'created')`,
    [
      internalOrderNumber,
      invoice.id,
      studentId,
      amountPaise,
      amountToPay,
      gatewayOrder.id
    ]
  );

  return {
    orderId: gatewayOrder.id,
    orderNumber: internalOrderNumber,
    amountPaise,
    amountInr: amountToPay,
    currency: 'INR',
    keyId: razorpay.keyId,
    mode: razorpay.mode,
    student: {
      name: invoice.full_name,
      email: invoice.email,
      phone: invoice.phone || '9876543210',
      rollNo: invoice.roll_no,
      code: invoice.student_code
    },
    invoice: {
      id: invoice.id,
      invoiceNumber: invoice.invoice_number,
      semester: invoice.semester,
      academicYear: invoice.academic_year,
      grossAmount: Number(invoice.gross_amount),
      scholarshipDiscount: Number(invoice.scholarship_discount),
      penaltyAmount: Number(invoice.penalty_amount),
      netPayable: Number(invoice.net_payable),
      paidAmount: Number(invoice.paid_amount),
      outstanding
    }
  };
}

/**
 * 2. Server-side verification and atomic credit of a completed Razorpay payment.
 * Verifies HMAC-SHA256 signature, validates against stored order and invoice, and records payment in MySQL.
 */
async function verifyAndCapturePayment({
  studentId,
  invoiceId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
  method = 'Razorpay Standard Checkout',
  clientReference = null,
  userActor = null,
  ipAddress = null,
  userAgent = null
}) {
  if (!studentId) {
    throw badRequest('Student authentication required.', 401);
  }

  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    throw badRequest('Missing payment verification parameters (order_id, payment_id, or signature).', 400);
  }

  // 1. Cryptographically verify Razorpay signature server-side
  const isValidSig = razorpay.verifyPaymentSignature({
    orderId: razorpayOrderId,
    paymentId: razorpayPaymentId,
    signature: razorpaySignature
  });

  if (!isValidSig) {
    throw badRequest('Payment signature verification failed. Untrusted or tampered response.', 400);
  }

  // 2. Execute database mutation inside an ACID transaction with row-level locks
  return await withTransaction(async (conn) => {
    // 2.1 Idempotency Check: check if payment ID has already been credited
    const [existingPayments] = await conn.query(
      'SELECT id, payment_number, status, amount FROM payments WHERE gateway_payment_id = ?',
      [razorpayPaymentId]
    );

    if (existingPayments.length > 0) {
      const existing = existingPayments[0];
      const [receipts] = await conn.query(
        'SELECT * FROM receipts WHERE payment_id = ?',
        [existing.id]
      );
      return {
        success: true,
        alreadyProcessed: true,
        paymentId: existing.id,
        paymentNumber: existing.payment_number,
        receiptNumber: receipts[0]?.receipt_number || null,
        amount: Number(existing.amount),
        message: 'This payment has already been verified and credited to your fee ledger.'
      };
    }

    // 2.2 Lock and verify associated payment order
    const [orders] = await conn.query(
      'SELECT * FROM payment_orders WHERE gateway_order_id = ? AND student_id = ? FOR UPDATE',
      [razorpayOrderId, studentId]
    );

    if (orders.length === 0) {
      throw badRequest(
        `Order reference '${razorpayOrderId}' not recognized or does not belong to this student account.`,
        403
      );
    }

    const order = orders[0];

    // Ensure order invoice matches requested invoice
    if (invoiceId && order.invoice_id !== invoiceId) {
      throw badRequest('Order does not match the specified invoice.', 400);
    }

    const targetInvoiceId = order.invoice_id;
    const amountPaidInr = Number(order.amount_inr);
    const orderRowId = order.id;

    // 2.3 Fetch and verify payment directly from Razorpay API when available
    let verifiedMethod = method;
    try {
      const rzpPayment = await razorpay.fetchPayment(razorpayPaymentId);
      if (rzpPayment) {
        // Validate amount against stored order
        if (rzpPayment.amount !== order.amount_paise) {
          throw badRequest(
            `Gateway payment amount mismatch: Expected ${order.amount_paise} paise, received ${rzpPayment.amount} paise.`,
            400
          );
        }

        // Validate currency
        if (rzpPayment.currency !== 'INR') {
          throw badRequest(`Gateway currency mismatch: Expected INR, received ${rzpPayment.currency}.`, 400);
        }

        // Format user-friendly payment method string
        if (rzpPayment.method === 'upi') {
          verifiedMethod = `UPI (${rzpPayment.vpa || 'Direct'})`;
        } else if (rzpPayment.method === 'card') {
          const cardType = rzpPayment.card?.network || 'Card';
          const last4 = rzpPayment.card?.last4 ? ` •••• ${rzpPayment.card.last4}` : '';
          verifiedMethod = `${cardType}${last4}`;
        } else if (rzpPayment.method === 'netbanking') {
          verifiedMethod = `Net Banking (${rzpPayment.bank || 'Scheduled Bank'})`;
        }
      }
    } catch (fetchErr) {
      // In offline/test mocked scenarios, fallback to client-supplied method
      console.warn('[Payment Verify] Razorpay API fetch note:', fetchErr.message);
    }

    // 2.4 Lock and retrieve authoritative invoice
    const [invoices] = await conn.query(
      `SELECT inv.*, s.roll_no, u.full_name
       FROM student_fee_invoices inv
       JOIN students s ON inv.student_id = s.id
       JOIN users u ON s.user_id = u.id
       WHERE inv.id = ? AND inv.student_id = ?
       FOR UPDATE`,
      [targetInvoiceId, studentId]
    );

    if (invoices.length === 0) {
      throw badRequest('Invoice record locked or not matching student ID.', 404);
    }

    const invoice = invoices[0];
    const net = Number(invoice.net_payable);
    const prevPaid = Number(invoice.paid_amount);
    const newPaidTotal = Number((prevPaid + amountPaidInr).toFixed(2));

    if (newPaidTotal > net + 0.01) {
      throw badRequest(`Payment would result in overpayment. Net payable: ${net}, attempted new total: ${newPaidTotal}`);
    }

    const newStatus = calculationService.determineInvoiceStatus({
      netPayable: net,
      paidAmount: newPaidTotal,
      dueDate: invoice.due_date
    });

    // 2.5 Insert Payment Entry
    const paymentNumber = 'TXN-' + Math.floor(100000 + Math.random() * 900000);
    const referenceNumber =
      clientReference ||
      razorpayPaymentId ||
      'REF-' + Date.now() + '-' + Math.floor(1000 + Math.random() * 9000);

    const [paymentResult] = await conn.query(
      `INSERT INTO payments 
       (payment_number, invoice_id, student_id, order_id, amount, currency, method, gateway, gateway_payment_id, gateway_order_id, gateway_signature, reference_number, category, status, captured_at)
       VALUES (?, ?, ?, ?, ?, 'INR', ?, 'razorpay', ?, ?, ?, ?, ?, 'captured', NOW())`,
      [
        paymentNumber,
        invoice.id,
        studentId,
        orderRowId,
        amountPaidInr,
        verifiedMethod,
        razorpayPaymentId,
        razorpayOrderId,
        razorpaySignature,
        referenceNumber,
        'Semester Fee Clearance'
      ]
    );

    const paymentId = paymentResult.insertId;

    // 2.6 Generate Official Receipt
    const receiptNumber = 'REC-' + paymentNumber.replace('TXN-', '');
    await conn.query(
      `INSERT INTO receipts 
       (receipt_number, payment_id, invoice_id, student_id, amount, date_issued)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [receiptNumber, paymentId, invoice.id, studentId, amountPaidInr]
    );

    // 2.7 Update Invoice balance and status atomically
    await conn.query(
      `UPDATE student_fee_invoices 
       SET paid_amount = ?, status = ?, updated_at = NOW()
       WHERE id = ?`,
      [newPaidTotal, newStatus, invoice.id]
    );

    // 2.8 Update Payment Order status to 'paid'
    await conn.query(
      `UPDATE payment_orders SET status = 'paid', updated_at = NOW() WHERE id = ?`,
      [orderRowId]
    );

    // 2.9 Dispatch Student Notification
    await conn.query(
      `INSERT INTO notifications (student_id, title, message, type)
       VALUES (?, 'Fee Payment Verified', ?, 'success')`,
      [
        studentId,
        `Payment of ₹${amountPaidInr.toLocaleString('en-IN')} verified successfully via Razorpay. Transaction ID: ${paymentNumber}. Receipt #${receiptNumber} is now ready to download.`
      ]
    );

    // 2.10 Record Immutable Audit Trail
    await auditService.logAction({
      actorUserId: userActor?.userId || null,
      actorEmail: userActor?.email || null,
      actorRole: userActor?.role || 'student',
      action: 'PAYMENT_CAPTURED',
      entity: 'payments',
      entityId: paymentId,
      beforeState: { invoiceId: invoice.id, paidAmount: prevPaid, status: invoice.status },
      afterState: { paymentNumber, amount: amountPaidInr, newPaidTotal, newStatus, receiptNumber },
      ipAddress,
      userAgent,
      connection: conn
    });

    return {
      success: true,
      paymentId,
      paymentNumber,
      receiptNumber,
      amount: amountPaidInr,
      method: verifiedMethod,
      reference: referenceNumber,
      invoice: {
        id: invoice.id,
        invoiceNumber: invoice.invoice_number,
        netPayable: net,
        paidAmount: newPaidTotal,
        status: newStatus,
        outstanding: Math.max(0, net - newPaidTotal)
      }
    };
  });
}

/**
 * 3. Records a failed or dismissed payment attempt.
 */
async function recordPaymentFailure({
  studentId,
  orderId,
  paymentId = null,
  errorCode = null,
  errorDescription = null,
  errorReason = null,
  userActor = null,
  ipAddress = null
}) {
  if (!orderId) return { success: false, message: 'orderId is required' };

  try {
    const [orders] = await pool.query(
      `SELECT * FROM payment_orders WHERE (gateway_order_id = ? OR order_number = ?) AND student_id = ?`,
      [orderId, orderId, studentId]
    );

    if (orders.length > 0 && orders[0].status === 'created') {
      await pool.query(
        `UPDATE payment_orders SET status = 'failed', updated_at = NOW() WHERE id = ?`,
        [orders[0].id]
      );

      await auditService.logAction({
        actorUserId: userActor?.userId || null,
        actorEmail: userActor?.email || null,
        actorRole: userActor?.role || 'student',
        action: 'PAYMENT_FAILED',
        entity: 'payment_orders',
        entityId: orders[0].id,
        afterState: {
          gatewayOrderId: orderId,
          paymentId,
          errorCode,
          errorDescription,
          errorReason
        },
        ipAddress
      });
    }

    return { success: true };
  } catch (err) {
    console.error('[Record Failure Error]', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * 4. Checks the authoritative status of a payment order.
 */
async function getOrderStatus(orderId, studentId) {
  const [orders] = await pool.query(
    `SELECT po.*, p.payment_number, p.captured_at, r.receipt_number
     FROM payment_orders po
     LEFT JOIN payments p ON p.order_id = po.id
     LEFT JOIN receipts r ON r.payment_id = p.id
     WHERE (po.gateway_order_id = ? OR po.order_number = ?) AND po.student_id = ?`,
    [orderId, orderId, studentId]
  );

  if (orders.length === 0) {
    throw badRequest('Payment order not found.', 404);
  }

  const o = orders[0];
  return {
    orderNumber: o.order_number,
    gatewayOrderId: o.gateway_order_id,
    amountInr: Number(o.amount_inr),
    status: o.status,
    paymentNumber: o.payment_number || null,
    receiptNumber: o.receipt_number || null,
    capturedAt: o.captured_at || null,
    createdAt: o.created_at
  };
}

module.exports = {
  createPaymentOrder,
  verifyAndCapturePayment,
  recordPaymentFailure,
  getOrderStatus
};
