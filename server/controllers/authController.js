const bcrypt = require('bcryptjs');
const { store } = require('../utils/storeAdapter');
const { signToken } = require('../middleware/authMiddleware');

function sanitizeUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    avatar: u.avatar,
    addresses: u.addresses || [],
    wishlist: u.wishlist || []
  };
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || String(password).length < 6) {
      return res.status(400).json({ success: false, message: 'Name, valid email, and password (min 6 chars) required.' });
    }
    const existing = await store.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }
    const passwordHash = await bcrypt.hash(String(password), 10);
    // Self-registration always assigns standard customer role (privilege escalation guard)
    const user = await store.createUser({ name, email, passwordHash, role: 'customer' });
    const token = signToken({ id: user.id, role: user.role, email: user.email });
    res.status(201).json({ success: true, message: 'Registered successfully.', token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }
    const user = await store.findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    const token = signToken({ id: user.id, role: user.role, email: user.email });
    res.json({ success: true, message: 'Login successful.', token, user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const { email, newPassword } = req.body;
    if (!email || !newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ success: false, message: 'Email and new password (min 6 chars) are required.' });
    }
    const user = await store.findUserByEmail(email);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Account not found for that email.' });
    }
    const passwordHash = await bcrypt.hash(String(newPassword), 10);
    await store.updateUserPassword(email, passwordHash);
    res.json({ success: true, message: 'Password updated cleanly. You may sign in now.' });
  } catch (err) {
    next(err);
  }
};

exports.getProfile = async (req, res) => {
  res.json({ success: true, user: sanitizeUser(req.user) });
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, addresses } = req.body;
    const updated = await store.updateUserProfile(req.user.id, { name, addresses });
    res.json({ success: true, message: 'Profile saved.', user: sanitizeUser(updated) });
  } catch (err) {
    next(err);
  }
};
