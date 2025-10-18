const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || null;

// Log JWT_SECRET status on module load (only in development)
if (process.env.NODE_ENV !== 'production') {
  console.log('[Auth Middleware] JWT_SECRET configured:', JWT_SECRET ? 'YES' : 'NO (using dev tokens)');
}

// Development token map for local testing (keeps current dev tokens working)
const devTokenMap = new Map();
// initialize a couple of known dev tokens (using normalized emails)
devTokenMap.set('admin-token', { name: 'Administrator', email: 'admin@local.com', role: 'admin' });
devTokenMap.set('demo-access-token', { name: 'Demo User', email: 'demo@local.com', role: 'viewer' });

function setDevToken(token, user) {
  try { devTokenMap.set(token, user); } catch (e) { /* ignore */ }
}

function getDevToken(token) {
  try { return devTokenMap.get(token); } catch (e) { return undefined; }
}

function signToken(user, expiresIn = '1h') {
  if (!JWT_SECRET) return null;
  return jwt.sign({ user, type: 'access' }, JWT_SECRET, { expiresIn });
}

function signRefreshToken(user, expiresIn = '7d') {
  if (!JWT_SECRET) return null;
  return jwt.sign({ user, type: 'refresh' }, JWT_SECRET, { expiresIn });
}

async function authenticate(req, res, next) {
  const auth = req.headers.authorization || req.headers.Authorization;
  if (!auth) return res.status(401).json({ message: 'Missing Authorization header' });

  const parts = auth.split(' ');
  const token = parts.length === 2 ? parts[1] : parts[0];

  // If JWT is configured, verify
  if (JWT_SECRET) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded.user || decoded;
      return next();
    } catch (err) {
      console.error('JWT verification failed:', err.message);
      return res.status(401).json({ message: 'Invalid or expired token', error: err.message });
    }
  }

  // Dev fallback: accept known dev tokens
  const devUser = getDevToken(token);
  if (devUser) {
    req.user = devUser;
    return next();
  }

  // Accept tokens starting with dev-access- only if a mapping exists (set by auth routes)
  if (token && token.startsWith('dev-access-')) {
    const mapped = getDevToken(token);
    if (mapped) {
      req.user = mapped;
      return next();
    }
  }

  return res.status(401).json({ message: 'Unauthorized' });
}

function authorize(roles = []) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    if (!roles || roles.length === 0) return next();
    if (roles.includes(req.user.role)) return next();
    return res.status(403).json({ message: 'Forbidden' });
  };
}

module.exports = {
  authenticate,
  authorize,
  signToken,
  signRefreshToken,
  // helpers for tests/dev flows
  setDevToken,
  getDevToken
};
