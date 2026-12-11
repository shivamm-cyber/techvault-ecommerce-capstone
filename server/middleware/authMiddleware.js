const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { store } = require('../utils/storeAdapter');

const FALLBACK_SECRET = crypto.randomBytes(32).toString('hex');

function getJwtSecret() {
  return (process.env.JWT_SECRET || '').trim() || FALLBACK_SECRET;
}

function signToken(payload, expiresIn = '7d') {
  return jwt.sign(payload, getJwtSecret(), { expiresIn });
}

function verifyToken(token) {
  return jwt.verify(token, getJwtSecret());
}

async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Authentication token required.' });
    }
    const token = authHeader.slice(7).trim();
    const decoded = verifyToken(token);
    const user = await store.findUserById(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Account no longer exists.' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired JWT token.' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Forbidden: Insufficient permissions.' });
    }
    next();
  };
}

module.exports = { signToken, verifyToken, protect, requireRole };
