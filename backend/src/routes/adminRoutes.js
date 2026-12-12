const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const reportController = require('../controllers/reportController');
const { requireAuth, requireRole } = require('../middleware/auth');

// All admin routes require admin authentication
router.use(requireAuth, requireRole('admin'));

router.get('/dashboard', adminController.getDashboard);
router.get('/fee-structures', adminController.getFeeStructures);
router.get('/students', adminController.getStudents);
router.get('/students/:id', adminController.getStudentById);
router.post('/students', adminController.createStudent);
router.get('/payments', adminController.getPayments);
router.get('/scholarships', adminController.getScholarships);
router.patch('/scholarships/:id', adminController.reviewScholarship);
router.get('/penalties', adminController.getPenalties);
router.post('/penalties', adminController.addPenalty);
router.delete('/penalties/:id', adminController.removePenalty);
router.get('/reports/collections', reportController.getCollectionsReport);
router.get('/reports/pending-fees', reportController.getPendingFeesReport);

module.exports = router;
