const Razorpay = require('razorpay');
const crypto = require('crypto');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const keyId = process.env.RAZORPAY_KEY_ID || '';
const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
const mode = (process.env.RAZORPAY_MODE || 'test').toLowerCase();

function validateConfig() {
  if (!keyId || !keySecret) {
    return {
      valid: false,
      error: 'RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is missing. Please set them in backend/.env'
    };
  }

  if (keyId.includes('placeholder') || keySecret.includes('placeholder')) {
    return {
      valid: false,
      error: 'Placeholder Razorpay credentials detected. Please provide your actual Razorpay Test Mode credentials.'
    };
  }

  if (mode === 'test' && !keyId.startsWith('rzp_test_')) {
    return {
      valid: false,
      error: `Invalid Test Mode Key ID '${keyId}'. Razorpay Test Mode Key IDs must start with 'rzp_test_'.`
    };
  }

  if (mode === 'live' && !keyId.startsWith('rzp_live_')) {
    return {
      valid: false,
      error: `Invalid Live Mode Key ID '${keyId}'. Razorpay Live Mode Key IDs must start with 'rzp_live_'.`
    };
  }

  return { valid: true, keyId, mode };
}

const configStatus = validateConfig();
let razorpayClient = null;

if (configStatus.valid) {
  try {
    razorpayClient = new Razorpay({
      key_id: keyId,
      key_secret: keySecret
    });
  } catch (err) {
    console.error('[Razorpay SDK] Failed to initialize client:', err.message);
  }
}

/**
 * Creates an authoritative Razorpay Order using the official SDK.
 * Never silently simulates successful orders.
 */
async function createOrder({ amountPaise, currency = 'INR', receipt, notes = {} }) {
  const check = validateConfig();
  if (!check.valid || !razorpayClient) {
    const err = new Error(check.error || 'Razorpay gateway is not configured.');
    err.statusCode = 503;
    throw err;
  }

  if (!amountPaise || amountPaise <= 0) {
    const err = new Error('Invalid order amount: must be greater than zero paise.');
    err.statusCode = 400;
    throw err;
  }

  try {
    const order = await razorpayClient.orders.create({
      amount: parseInt(amountPaise, 10),
      currency: currency.toUpperCase(),
      receipt: String(receipt).slice(0, 40),
      notes
    });

    return order;
  } catch (apiError) {
    console.error('[Razorpay API Error] Order creation failed:', apiError);
    const err = new Error(apiError.error?.description || apiError.message || 'Failed to create Razorpay order.');
    err.statusCode = apiError.statusCode || 502;
    err.details = apiError.error;
    throw err;
  }
}

/**
 * Fetches verified payment details directly from the Razorpay API.
 */
async function fetchPayment(paymentId) {
  if (!paymentId) return null;
  const check = validateConfig();
  if (!check.valid || !razorpayClient) return null;

  try {
    return await razorpayClient.payments.fetch(paymentId);
  } catch (err) {
    console.warn(`[Razorpay API] Could not fetch payment ${paymentId}:`, err.message);
    return null;
  }
}

/**
 * Cryptographically verifies Razorpay Checkout payment signature using HMAC-SHA256.
 * Expected signature = HMAC-SHA256(order_id + "|" + payment_id, secret)
 */
function verifyPaymentSignature({ orderId, paymentId, signature }) {
  if (!orderId || !paymentId || !signature) {
    return false;
  }

  const check = validateConfig();
  if (!check.valid) {
    return false;
  }

  try {
    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    const expectedBuf = Buffer.from(expected, 'utf8');
    const signatureBuf = Buffer.from(signature, 'utf8');

    if (expectedBuf.length !== signatureBuf.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuf, signatureBuf);
  } catch (err) {
    console.error('[Signature Verification Error]', err.message);
    return false;
  }
}

/**
 * Cryptographically verifies webhook signature against raw request body using HMAC-SHA256.
 */
function verifyWebhookSignature({ rawBody, signature }) {
  if (!signature || !rawBody) {
    return false;
  }

  const secret = webhookSecret;
  if (!secret || secret.includes('placeholder')) {
    console.warn('[Webhook] Webhook secret not configured or placeholder.');
    return false;
  }

  try {
    const expected = crypto
      .createHmac('sha256', secret)
      .update(rawBody)
      .digest('hex');

    const expectedBuf = Buffer.from(expected, 'utf8');
    const signatureBuf = Buffer.from(signature, 'utf8');

    if (expectedBuf.length !== signatureBuf.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuf, signatureBuf);
  } catch (err) {
    console.error('[Webhook Verification Error]', err.message);
    return false;
  }
}

module.exports = {
  isConfigured: configStatus.valid,
  keyId: configStatus.valid ? keyId : '',
  mode,
  validateConfig,
  createOrder,
  fetchPayment,
  verifyPaymentSignature,
  verifyWebhookSignature
};
