const jwt = require('jsonwebtoken');
const env = require('../config/env');

function guestOnly(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next();
    }

    const token = authHeader.slice(7).trim();

    try {
        jwt.verify(token, env.jwtSecret);
        return res.status(400).json({ message: 'Already logged in' });
    } catch (error) {
        return next();
    }
}

module.exports = guestOnly;
