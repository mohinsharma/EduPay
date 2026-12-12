const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { authenticateToken } = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');
const { testConnection } = require('./config/db');

// Route Handlers
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const adminRoutes = require('./routes/adminRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const webhookRoutes = require('./routes/webhookRoutes');

const app = express();

// 1. Security Headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          "'unsafe-eval'",
          "https://checkout.razorpay.com",
          "https://unpkg.com",
          "https://cdn.jsdelivr.net"
        ],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          "https://fonts.googleapis.com"
        ],
        fontSrc: [
          "'self'",
          "https://fonts.gstatic.com",
          "data:"
        ],
        imgSrc: [
          "'self'",
          "data:",
          "blob:",
          "https://images.unsplash.com",
          "https://*.razorpay.com"
        ],
        connectSrc: [
          "'self'",
          "https://api.razorpay.com",
          "https://*.razorpay.com"
        ],
        frameSrc: [
          "'self'",
          "https://api.razorpay.com",
          "https://checkout.razorpay.com"
        ]
      }
    },
    crossOriginEmbedderPolicy: false
  })
);

// 2. CORS
app.use(
  cors({
    origin: true,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
  })
);

// 3. Logger (minimal in test)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// 4. Raw-Body Webhooks must be mounted BEFORE general express.json()
app.use('/api/webhooks', express.raw({ type: '*/*' }), (req, res, next) => {
  if (Buffer.isBuffer(req.body)) {
    req.rawBody = req.body.toString('utf8');
    try {
      req.body = JSON.parse(req.rawBody);
    } catch {
      // Body remains string if not JSON
    }
  }
  next();
}, webhookRoutes);

// 5. Standard Body Parsers
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// 6. Token Authentication Middleware (attaches req.user)
app.use(authenticateToken);

// 7. System Health Endpoint
app.get('/health', async (req, res) => {
  const dbHealth = await testConnection();
  res.json({
    status: 'ok',
    service: 'EduPay 2.0 API',
    timestamp: new Date().toISOString(),
    database: dbHealth
  });
});

// 8. REST API Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payments', paymentRoutes);

// 9. Static Frontend Hosting (Serves built EduPay React/Vite frontend)
const frontendRoot = path.resolve(__dirname, '../../dist');
app.use(express.static(frontendRoot));

// Fallback to index.html for non-API page requests
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ success: false, message: 'API route not found' });
  }
  // If specific html page requested, express.static handles it. If unknown, serve index.html
  res.sendFile(path.join(frontendRoot, 'index.html'));
});

// 10. Global Error Handler
app.use(errorHandler);

module.exports = app;
