const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { requireAuth, requireRole } = require('../middleware/auth');

// All student routes require student authentication
router.use(requireAuth, requireRole('student'));

router.get('/dashboard', studentController.getDashboard);
router.get('/profile', studentController.getProfile);
router.patch('/profile', studentController.updateProfile);
router.get('/fees', studentController.getFees);
router.get('/payments', studentController.getPayments);
router.get('/receipts', studentController.getReceipts);
router.get('/scholarships', studentController.getScholarships);
router.post('/scholarships', studentController.applyScholarship);
router.get('/notifications', studentController.getNotifications);
router.patch('/notifications/:id/read', studentController.markNotificationRead);

// Reset current student's demo invoice balance so Razorpay & QR can be re-tested anytime
router.post('/reset-demo', async (req, res, next) => {
  try {
    const { pool } = require('../config/db');
    const studentId = req.user.studentId;
    if (!studentId) {
      return res.status(403).json({ success: false, message: 'Student profile required.' });
    }
    await pool.query(
      `UPDATE student_fee_invoices
       SET penalty_amount = 500.00,
           net_payable = GREATEST(gross_amount - scholarship_discount + 500.00, 0),
           paid_amount = LEAST(62000.00, GREATEST(gross_amount - scholarship_discount + 500.00 - 25000.00, 0)),
           status = 'Partial'
       WHERE student_id = ?`,
      [studentId]
    );
    res.json({ success: true, message: 'Demo fee balance restored for re-testing.' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
