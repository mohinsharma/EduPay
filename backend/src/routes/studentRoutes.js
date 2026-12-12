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

module.exports = router;
