const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const { dbStatus } = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

function createApp() {
  const app = express();
  app.set('trust proxy', 1); // Render sits behind a proxy; needed for correct rate-limit IPs.
  app.disable('x-powered-by');

  app.use(helmet());

  // CLIENT_URL may hold several comma-separated origins.
  const allowed = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean);
  app.use(
    cors({
      origin(origin, cb) {
        // Allow non-browser clients (curl, health checks) that send no Origin.
        if (!origin || allowed.includes(origin)) return cb(null, true);
        return cb(null, false);
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '50kb' }));
  app.use(
    '/api',
    rateLimit({ windowMs: 60 * 1000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false })
  );

  app.get('/api/health', (req, res) => {
    const database = dbStatus();
    res.status(database === 'connected' ? 200 : 503).json({
      success: database === 'connected',
      status: database === 'connected' ? 'ok' : 'degraded',
      service: 'LandScope API',
      environment: process.env.NODE_ENV || 'development',
      database,
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/', (req, res) => res.json({ success: true, message: 'LandScope API. See /api/health' }));

  app.use('/api/auth', require('./routes/authRoutes'));
  app.use('/api/localities', require('./routes/localityRoutes'));
  app.use('/api/favorites', require('./routes/favoriteRoutes'));
  app.use('/api/admin', require('./routes/adminRoutes'));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = createApp;
