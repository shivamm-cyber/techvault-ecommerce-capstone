/**
 * =============================================================================
 * FULL-STACK CAPSTONE: E-COMMERCE PLATFORM (TECHVAULT)
 * Student Name: SHIVAM | Roll Number: 2501660042
 * Institution: School of Engineering & Technology, K.R. Mangalam University
 * =============================================================================
 * Module: server/auth.js
 * JWT Authentication & Role-Based Authorization Middleware (Standard Crypto)
 * =============================================================================
 */

const crypto = require('crypto');
const { db, hashPassword } = require('./db');

const JWT_SECRET = 'techvault_jwt_production_secret_key_2026';

function base64UrlEncode(str) {
  return Buffer.from(str)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(str) {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) {
    str += '=';
  }
  return Buffer.from(str, 'base64').toString('utf8');
}

// Generate signed JWT token
function signToken(payload, expiresInSeconds = 86400 * 7) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const fullPayload = { ...payload, exp };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(fullPayload));

  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

// Verify signed JWT token
function verifyTokenString(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [header, payload, signature] = parts;
    const expectedSignature = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${header}.${payload}`)
      .digest('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

    if (signature !== expectedSignature) {
      return null;
    }

    const decoded = JSON.parse(base64UrlDecode(payload));
    const now = Math.floor(Date.now() / 1000);
    if (decoded.exp && decoded.exp < now) {
      return null; // Expired
    }

    return decoded;
  } catch (err) {
    return null;
  }
}

// Express/Node middleware to authenticate request
function authenticate(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(401).json({ success: false, message: 'Access denied: No authorization token provided.' });
  }

  const parts = authHeader.split(' ');
  const token = parts.length === 2 ? parts[1] : parts[0];

  const decoded = verifyTokenString(token);
  if (!decoded) {
    return res.status(401).json({ success: false, message: 'Access denied: Invalid or expired token.' });
  }

  const user = db.findUserById(decoded.id);
  if (!user) {
    return res.status(401).json({ success: false, message: 'User account no longer exists.' });
  }

  req.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  next();
}

// Role-based authorization middleware
function authorizeRole(role) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }
    if (req.user.role !== role) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Requires '${role}' privilege. Your current role is '${req.user.role}'.`
      });
    }
    next();
  };
}

module.exports = {
  signToken,
  verifyTokenString,
  authenticate,
  authorizeRole,
  hashPassword
};
