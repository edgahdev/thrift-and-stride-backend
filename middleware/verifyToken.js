const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];

    // Check if header exists and starts with "Bearer "
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: '🚫 No token provided or format is incorrect' });
    }

    const token = authHeader.split(' ')[1];

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        const message =
          err.name === 'TokenExpiredError'
            ? '⏰ Token has expired'
            : '❌ Invalid token';
        return res.status(403).json({ message });
      }

      // Attach decoded user data to request
      req.user = decoded; // { id, email, isAdmin }

      next(); // ✅ Proceed to the next middleware
    });
  } catch (error) {
    console.error('Token verification error:', error.message);
    res.status(500).json({ message: '💥 Server error during token verification' });
  }
};

module.exports = verifyToken;
