const mongoose = require('mongoose');

/**
 * Connects to MongoDB Atlas using MONGODB_URI.
 * There is deliberately no fallback to a local database.
 */
async function connectDB(uri = process.env.MONGODB_URI) {
  if (!uri || uri.includes('YOUR_MONGODB_ATLAS_CONNECTION_STRING')) {
    throw new Error(
      'MONGODB_URI is not set. Add your MongoDB Atlas connection string to backend/.env (see .env.example).'
    );
  }

  mongoose.set('strictQuery', true);

  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    // Log only the host name, never the credentials.
    console.log(`[db] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    // err.message from the driver does not include the password.
    console.error(`[db] MongoDB connection failed: ${err.message}`);
    throw err;
  }
}

const STATES = ['disconnected', 'connected', 'connecting', 'disconnecting'];
function dbStatus() {
  return STATES[mongoose.connection.readyState] || 'unknown';
}

module.exports = { connectDB, dbStatus };
