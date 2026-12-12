const HttpError = require('../utils/httpError');

function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== 'ADMIN') {
    throw new HttpError(403, 'Admin access required.');
  }
  next();
}

module.exports = { adminOnly };
