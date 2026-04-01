const jwt = require('jsonwebtoken');
const env = require('../config/env');
const e = require('express');

function authMiddleware(req, res, next) {
   const authHeader = req.headers['authorization'];
   console.log('Auth header:', authHeader); // Debug log for auth header
if (!authHeader||!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization header missing' });
}
const token = authHeader.slice(7).trim();

try {
    const decoded = jwt.verify(token, env.jwtSecret);
    console.log('Decoded token:', decoded); // Debug log for decoded token
    req.user = decoded.user;
    next();
} catch (error) {
    console.log('JWT verify error:', error.name, error.message);
    return res.status(401).json({ message: 'Invalid or expired token' });
}   }

module.exports = authMiddleware;