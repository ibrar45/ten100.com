function requireRole(...allowedRoles) {
    return (req, res, next) => {
        console.log('Checking roles:', { userRole: req.user ? req.user.role : null, allowedRoles });
        if (!req.user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ error: 'Insufficient permissions' });
        }

        next();
    };
}
exports = module.exports = requireRole;