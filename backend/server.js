require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const { connectDB } = require('./config/db');
const createApp = require('./app');

const PORT = Number(process.env.PORT) || 5000;
const HOST = '0.0.0.0';

async function start() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error('[startup] JWT_SECRET is missing or shorter than 32 characters. Set it in backend/.env.');
    process.exit(1);
  }

  try {
    await connectDB(); // Connect to Atlas BEFORE accepting requests.
  } catch (err) {
    if (!process.env.MONGODB_URI) console.error(`[startup] ${err.message}`);
    console.error('[startup] Could not connect to MongoDB Atlas. Check MONGODB_URI and Atlas Network Access.');
    process.exit(1);
  }

  const server = createApp().listen(PORT, HOST, () => {
    console.log(`[startup] LandScope API listening on http://${HOST}:${PORT} (${process.env.NODE_ENV || 'development'})`);
  });

  const shutdown = (signal) => {
    console.log(`[shutdown] ${signal} received, closing...`);
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start();
