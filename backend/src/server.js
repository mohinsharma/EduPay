const dotenv = require('dotenv');
const path = require('path');
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = require('./app');
const { testConnection } = require('./config/db');
const razorpay = require('./config/razorpay');

const PORT = process.env.PORT || 5000;

async function startServer() {
  console.log('----------------------------------------------------');
  console.log('       EduPay 2.0 — Education Fee Management        ');
  console.log('----------------------------------------------------');

  // Verify MySQL
  const dbStatus = await testConnection();
  if (dbStatus.success) {
    console.log(`[Database]  MySQL Connected successfully to '${dbStatus.db}'`);
  } else {
    console.error(`[Database]  MySQL Connection Failed: ${dbStatus.error}`);
    console.error('            Verify credentials in backend/.env');
  }

  // Verify Gateway
  const gatewayStatus = razorpay.validateConfig();
  if (gatewayStatus.valid) {
    console.log(`[Gateway]   Razorpay Test Mode Gateway active. Key ID: ${gatewayStatus.keyId}`);
  } else {
    console.warn(`[Gateway]   WARNING: Razorpay gateway configuration invalid: ${gatewayStatus.error}`);
    console.warn('            Please supply valid RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env');
  }

  const server = app.listen(PORT, () => {
    console.log(`[Server]    HTTP Server running on http://localhost:${PORT}`);
    console.log(`[Frontend]  Portal available at http://localhost:${PORT}/login.html`);
    console.log('----------------------------------------------------');
  });

  return server;
}

if (require.main === module) {
  startServer().catch(err => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

module.exports = { startServer };
