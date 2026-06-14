require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const apiRoutes = require('./routes/api');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;
const frontendPath = path.join(__dirname, '..', 'frontend');

// ============ MIDDLEWARE ============
app.use(helmet({
  contentSecurityPolicy: false,
})); // Security headers
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: Number(process.env.RATE_LIMIT_MAX || 100), // limit each IP per windowMs
});
app.use(limiter);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ limit: '1mb', extended: true }));

// ============ ROUTES ============
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.use('/api/v1', apiRoutes);

// Dashboard static files
app.use(express.static(frontendPath));
app.get('/', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// ============ ERROR HANDLING ============
app.use(notFound);
app.use(errorHandler);

// ============ START SERVER ============
function startServer() {
  const server = app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════╗
║    🚗 SMART PARKING API - SERVER STARTED 🚗    ║
╠════════════════════════════════════════════════╣
║  Server running on: http://localhost:${PORT}         ║
║  Environment: ${process.env.NODE_ENV || 'development'}           ║
║  Database: ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 5432}           ║
╚════════════════════════════════════════════════╝
  `);
  });

  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully...');
    server.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
  });

  return server;
}

if (require.main === module) {
  startServer();
}

module.exports = app;
module.exports.startServer = startServer;
