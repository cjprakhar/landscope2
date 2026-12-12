const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HttpError = require('../utils/httpError');

async function protect(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Not authenticated. Please log in.');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    const msg = err.name === 'TokenExpiredError' ? 'Session expired. Please log in again.' : 'Invalid token.';
    throw new HttpError(401, msg);
  }

  // Load the user fresh so role changes and deletions take effect immediately.
  const user = await User.findById(payload.id);
  if (!user) throw new HttpError(401, 'Account no longer exists.');
  req.user = user;
  next();
}

module.exports = { protect };
