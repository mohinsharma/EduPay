const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { requireAuth, rateLimit } = require('../middleware/auth');

// Brute-force rate limiter on login (max 15 attempts per 10 minutes)
const loginLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 15,
  message: 'Too many login attempts. Please wait 10 minutes before trying again.'
});

router.post('/login', loginLimiter, authController.login);
router.post('/register', loginLimiter, authController.register);
router.post('/logout', authController.logout);
router.get('/me', requireAuth, authController.me);

module.exports = router;
