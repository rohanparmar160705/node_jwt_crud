// Authentication middleware (JWT protect)
// Extracts and verifies Bearer token and attaches current user to req
// Returns 401 on missing/invalid token or when user not found

const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function protect(req, res, next) {
    try {
        let token;
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            token = authHeader.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({ message: 'Not authorized, token missing' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET); // throws on invalid/expired token
        const user = await User.findByPk(decoded.id, { attributes: { exclude: ['password'] } });
        req.user = user;
        if (!req.user) {
            return res.status(401).json({ message: 'Not authorized, user not found' });
        }
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Not authorized, token failed' });
    }
}

module.exports = { protect };

// End of middleware/authMiddleware.js
// Reuse across protected routes to enforce authentication


