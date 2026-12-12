const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const HttpError = require('../utils/httpError');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// At least 8 chars, one letter and one number.
const STRONG_PW_RE = /^(?=.*[A-Za-z])(?=.*\d).{8,128}$/;

const str = (v) => (typeof v === 'string' ? v.trim() : '');

async function register(req, res) {
  const name = str(req.body?.name);
  const email = str(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const confirmPassword = typeof req.body?.confirmPassword === 'string' ? req.body.confirmPassword : undefined;

  const errors = {};
  if (name.length < 2 || name.length > 80) errors.name = 'Name must be 2–80 characters';
  if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address';
  if (!STRONG_PW_RE.test(password)) {
    errors.password = 'Password must be at least 8 characters and include a letter and a number';
  }
  if (confirmPassword !== undefined && confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match';
  }
  if (Object.keys(errors).length) throw new HttpError(400, Object.values(errors)[0], errors);

  if (await User.exists({ email })) throw new HttpError(409, 'An account with this email already exists');

  // Role is never taken from the request body: every registration is a USER.
  const user = await User.create({ name, email, password, role: 'USER' });
  res.status(201).json({ success: true, token: generateToken(user), user: user.toSafeJSON() });
}

async function login(req, res) {
  const email = str(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!email || !password) throw new HttpError(400, 'Email and password are required');

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new HttpError(401, 'Invalid email or password');
  }
  res.json({ success: true, token: generateToken(user), user: user.toSafeJSON() });
}

async function me(req, res) {
  res.json({ success: true, user: req.user.toSafeJSON() });
}

module.exports = { register, login, me };
