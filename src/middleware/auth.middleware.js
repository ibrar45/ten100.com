const jwt = require('jsonwebtoken');
const env = require('../config/env');

function authMiddleware(req, res, next) {
   const authHeader = req.headers['authorization'];
if (!authHeader||!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization header missing' });
}
const token = authHeader.slice(7).trim();

try {
    const decoded = jwt.verify(token, env.jwtSecret);
    req.user = decoded.user;
    next();
} catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
}   }

module.exports = authMiddleware;