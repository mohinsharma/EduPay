const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.post('/orders', requireAuth, requireRole('student'), paymentController.createOrder);
router.post('/verify', requireAuth, requireRole('student'), paymentController.verifyPayment);
router.post('/failed', requireAuth, requireRole('student'), paymentController.reportFailedPayment);
router.get('/orders/:orderId/status', requireAuth, requireRole('student'), paymentController.getOrderStatus);
router.post('/qr/create', requireAuth, requireRole('student'), paymentController.createQr);
router.get('/qr/:qrId/status', requireAuth, paymentController.getQrStatus);
router.post('/qr/general', requireAuth, requireRole('admin'), paymentController.createGeneralQr);
router.get('/:id/status', requireAuth, paymentController.getPaymentStatus);

module.exports = router;
