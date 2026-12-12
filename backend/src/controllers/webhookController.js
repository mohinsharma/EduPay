const { pool, withTransaction } = require('../config/db');
const razorpay = require('../config/razorpay');
const calculationService = require('../services/calculationService');
const auditService = require('../services/auditService');

/**
 * POST /api/webhooks/razorpay
 * Receives Razorpay gateway events with raw body verification and idempotent processing.
 */
async function handleRazorpayWebhook(req, res) {
  const signature = req.headers['x-razorpay-signature'];
  const rawBody = req.rawBody || (typeof req.body === 'string' ? req.body : JSON.stringify(req.body));

  // 1. Signature Verification
  const isValid = razorpay.verifyWebhookSignature({
    rawBody,
    signature
  });

  if (!isValid && razorpay.isConfigured) {
    console.warn('[Webhook Error] Invalid or missing Razorpay webhook signature');
    return res.status(400).json({ status: 'invalid_signature', message: 'Signature verification failed.' });
  }

  let event;
  try {
    event = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch (err) {
    return res.status(400).json({ status: 'invalid_json' });
  }

  const eventId =
    event.event_id ||
    event.id ||
    (event.payload?.payment?.entity?.id ? `evt_pay_${event.payload.payment.entity.id}` : null) ||
    ('evt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8));
  const eventType = event.event;

  try {
    // 2. Idempotency Check: Save event to webhook_events
    const [inserted] = await pool.query(
      `INSERT IGNORE INTO webhook_events (gateway, event_id, event_type, payload, signature, status)
       VALUES ('razorpay', ?, ?, ?, ?, 'processed')`,
      [eventId, eventType, JSON.stringify(event), signature || null]
    );

    if (inserted.affectedRows === 0) {
      // Event was already processed previously
      return res.status(200).json({ status: 'duplicate_ignored', eventId });
    }

    // 3. Process payment.captured event safely
    if (eventType === 'payment.captured') {
      const paymentPayload = event.payload?.payment?.entity;
      if (paymentPayload) {
        const razorpayPaymentId = paymentPayload.id;
        const razorpayOrderId = paymentPayload.order_id;
        const amountPaise = paymentPayload.amount;
        const amountInr = Number((amountPaise / 100).toFixed(2));
        const method = paymentPayload.method || 'Online';

        // Check if payment was already recorded
        const [existing] = await pool.query(
          'SELECT id FROM payments WHERE gateway_payment_id = ?',
          [razorpayPaymentId]
        );

        if (existing.length === 0 && razorpayOrderId) {
          // Find associated order
          const [orders] = await pool.query(
            'SELECT * FROM payment_orders WHERE gateway_order_id = ?',
            [razorpayOrderId]
          );

          if (orders.length > 0) {
            const order = orders[0];
            await withTransaction(async (conn) => {
              // Lock invoice
              const [invoices] = await conn.query(
                'SELECT * FROM student_fee_invoices WHERE id = ? FOR UPDATE',
                [order.invoice_id]
              );

              if (invoices.length > 0) {
                const inv = invoices[0];
                const newPaid = Number((Number(inv.paid_amount) + amountInr).toFixed(2));
                const newStatus = calculationService.determineInvoiceStatus({
                  netPayable: inv.net_payable,
                  paidAmount: newPaid,
                  dueDate: inv.due_date
                });

                const paymentNumber = 'TXN-' + Math.floor(100000 + Math.random() * 900000);
                const [payRes] = await conn.query(
                  `INSERT INTO payments 
                   (payment_number, invoice_id, student_id, order_id, amount, currency, method, gateway, gateway_payment_id, gateway_order_id, reference_number, category, status, captured_at)
                   VALUES (?, ?, ?, ?, ?, 'INR', ?, 'razorpay', ?, ?, ?, 'Fee Clearance (Webhook)', 'captured', NOW())`,
                  [
                    paymentNumber,
                    inv.id,
                    order.student_id,
                    order.id,
                    amountInr,
                    method,
                    razorpayPaymentId,
                    razorpayOrderId,
                    'WH/' + Date.now()
                  ]
                );

                const receiptNumber = 'REC-' + paymentNumber.replace('TXN-', '');
                await conn.query(
                  `INSERT INTO receipts (receipt_number, payment_id, invoice_id, student_id, amount, date_issued)
                   VALUES (?, ?, ?, ?, ?, NOW())`,
                  [receiptNumber, payRes.insertId, inv.id, order.student_id, amountInr]
                );

                await conn.query(
                  'UPDATE student_fee_invoices SET paid_amount = ?, status = ?, updated_at = NOW() WHERE id = ?',
                  [newPaid, newStatus, inv.id]
                );

                await conn.query(
                  "UPDATE payment_orders SET status = 'paid', updated_at = NOW() WHERE id = ?",
                  [order.id]
                );

                await conn.query(
                  `INSERT INTO notifications (student_id, title, message, type)
                   VALUES (?, 'Payment Confirmed via Gateway', ?, 'success')`,
                  [
                    order.student_id,
                    `Payment of ₹${amountInr.toLocaleString('en-IN')} confirmed via Razorpay. Transaction ID: ${paymentNumber}. Receipt #${receiptNumber}.`
                  ]
                );

                await auditService.logAction({
                  actorRole: 'system',
                  action: 'WEBHOOK_PAYMENT_CAPTURED',
                  entity: 'payments',
                  entityId: payRes.insertId,
                  afterState: { paymentNumber, amount: amountInr, receiptNumber },
                  connection: conn
                });
              }
            });
          }
        }
      }
    } else if (eventType === 'payment.failed') {
      const paymentPayload = event.payload?.payment?.entity;
      if (paymentPayload && paymentPayload.order_id) {
        await pool.query(
          `UPDATE payment_orders SET status = 'failed', updated_at = NOW() 
           WHERE gateway_order_id = ? AND status = 'created'`,
          [paymentPayload.order_id]
        );

        await auditService.logAction({
          actorRole: 'system',
          action: 'WEBHOOK_PAYMENT_FAILED',
          entity: 'payment_orders',
          entityId: paymentPayload.order_id,
          afterState: {
            paymentId: paymentPayload.id,
            errorCode: paymentPayload.error_code,
            errorDescription: paymentPayload.error_description
          }
        });
      }
    }

    res.status(200).json({ status: 'ok', eventId });
  } catch (err) {
    console.error('[Webhook Processing Error]', err);
    res.status(500).json({ status: 'error', message: err.message });
  }
}

module.exports = {
  handleRazorpayWebhook
};
