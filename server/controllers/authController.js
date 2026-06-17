const crypto = require('crypto');

const SECRET = process.env.AUTH_SECRET || 'kitab-fallback-secret';
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours max lifetime as a safety net

function sign(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  return `${data}.${signature}`;
}

function verify(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [data, signature] = token.split('.');
  const expected = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  if (signature !== expected) return null;
  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString());
    if (payload.exp && Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

// POST /api/auth/staff-login
exports.staffLogin = (req, res) => {
  const { username, password } = req.body;

  const validUsername = process.env.STAFF_USERNAME;
  const validPassword = process.env.STAFF_PASSWORD;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username and password are required.' });
  }

  if (username !== validUsername || password !== validPassword) {
    return res.status(401).json({ success: false, message: 'Invalid staff ID or password.' });
  }

  const token = sign({ role: 'staff', exp: Date.now() + TOKEN_TTL_MS });
  res.json({ success: true, token });
};

// Middleware to protect staff API routes
exports.requireStaffAuth = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const payload = verify(token);

  if (!payload || payload.role !== 'staff') {
    return res.status(401).json({ success: false, message: 'Staff authentication required.' });
  }

  next();
};
