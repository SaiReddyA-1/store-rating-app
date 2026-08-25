import jwt from 'jsonwebtoken';

/**
 * Verifies the bearer token on the Authorization header and attaches the
 * decoded payload to req.user as { userId, role, name }.
 */
export const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token missing' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
    req.user = decoded;
    next();
  });
};

/**
 * Restricts a route to the given roles. Always used after authenticateToken.
 *
 *   router.get('/users', authenticateToken, authorizeRoles('ADMIN'), listUsers);
 */
export const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Permission denied: insufficient privileges' });
  }
  next();
};
