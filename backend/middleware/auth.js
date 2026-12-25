const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "shopkart_super_secret_jwt_key_change_me_2026";
const DEFAULT_USER = {
  id: 1,
  name: "Aditya Shinde",
  email: "demo@shopkart.com",
};

/**
 * Extract and verify Bearer JWT token from request header.
 * Returns decoded payload or null.
 */
function parseToken(req) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) {
    return null;
  }
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

/**
 * Strict auth middleware: returns 401 if token is missing or invalid.
 */
function authenticate(req, res, next) {
  const decoded = parseToken(req);
  if (!decoded) {
    return res.status(401).json({ message: "Unauthorized. Please sign in again." });
  }
  req.user = decoded;
  return next();
}

/**
 * Optional auth middleware: attaches decoded JWT user if present,
 * otherwise falls back to the seeded demo user (id: 1) so browsing/cart/orders
 * work smoothly before login.
 */
function optionalAuth(req, res, next) {
  const decoded = parseToken(req);
  req.user = decoded || DEFAULT_USER;
  return next();
}

module.exports = {
  JWT_SECRET,
  DEFAULT_USER,
  authenticate,
  optionalAuth,
};
