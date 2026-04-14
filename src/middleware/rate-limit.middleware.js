const rateLimit = require('express-rate-limit');

const authRouteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.AUTH_RATE_LIMIT_MAX) || 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests', data: null, errors: [] },
});

module.exports = {
  authRouteLimiter,
};
