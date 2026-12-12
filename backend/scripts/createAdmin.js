/**
 * Creates an ADMIN account, or promotes an existing account with the same email.
 * Reads ADMIN_EMAIL, ADMIN_PASSWORD (and optional ADMIN_NAME) from the environment.
 * Never logs the password and is never exposed through the API.
 *   npm run create-admin
 */
require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const User = require('../models/User');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STRONG_PW_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{10,128}$/;

async function run() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = (process.env.ADMIN_NAME || 'LandScope Admin').trim();

  if (!EMAIL_RE.test(email)) throw new Error('ADMIN_EMAIL is missing or invalid.');
  if (!STRONG_PW_RE.test(password)) {
    throw new Error('ADMIN_PASSWORD must be at least 10 characters with upper-case, lower-case and a number.');
  }

  await connectDB();
  const existing = await User.findOne({ email });
  if (existing) {
    existing.role = 'ADMIN';
    existing.password = password; // re-hashed by the pre-save hook
    await existing.save();
    console.log(`[admin] Existing account ${email} promoted to ADMIN and password reset.`);
  } else {
    await User.create({ name, email, password, role: 'ADMIN' });
    console.log(`[admin] ADMIN account created for ${email}.`);
  }
  console.log('[admin] Remove ADMIN_PASSWORD from your .env file now.');
}

run()
  .catch((err) => {
    console.error('[admin] Failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.connection.close());
