// Step 00: Import Express router.
const express = require('express');
// Step 01: Import request validators.
const { body, validationResult } = require('express-validator');
// Step 02: Import User model.
const User = require('../users/user.model');
// Step 03: Import bcrypt for password hashing/verification.
const bcrypt = require('bcryptjs');
// Step 04: Import JWT for token creation.
const jwt = require('jsonwebtoken');
// Step 05: Import env config (JWT secret).
const env = require('../../config/env');

// Step 06: Create auth router.
const router = express.Router();
const authMiddleware = require('../../middleware/auth.middleware');
// Step 07: Register route - create new account.
router.post(
    '/register',
    [
        body('username').isLength({ min: 3, max: 30 }).withMessage('Username must be between 3 and 30 characters'),
        body('email').isEmail().withMessage('Invalid email address'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
        body('role').isIn(['tenant', 'property_owner', 'admin', 'hostel_owner']).withMessage('Invalid role'),
    ],
    async (req, res,) => {
        try {
            // Step 08: Return validation errors early.
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({ errors: errors.array() });
            }

            // Step 09: Extract request body fields.
            const { username, email, password, role } = req.body;
            // Step 10: Check unique username and email.
            const [existingUser, existingEmail] = await Promise.all([
                User.findOne({ username }),
                User.findOne({ email }),
            ]);

            if (existingUser) {
                return res.status(400).json({ message: 'Username already exists' });
            }
            if (existingEmail) {
                return res.status(400).json({ message: 'Email already exists' });
            }

            // Step 11: Hash password before saving.
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            // Step 12: Create user with hashed password.
            const newUser = new User({
                username,
                email,
                password: hashedPassword,
                role,
            });
            await newUser.save();

            // Step 13: Sign JWT token with user id + role.
            const token = jwt.sign(
                { user: { id: newUser.id, role: newUser.role } },
                env.jwtSecret,
                { expiresIn: '1h' }
            );

            // Step 14: Return token + safe user data.
            return res.status(201).json({
                token,
                message: 'User registered successfully',
                user: {
                    id: newUser.id,
                    username: newUser.username,
                    email: newUser.email,
                    role: newUser.role,
                },
            });
        } catch (error) {
            if (error.code === 11000) {
                return res.status(400).json({ message: 'Email or username already exists' });
            }
            console.error('Error registering user', error.message);
            return res.status(500).json({ message: 'Server error' });
        }
    }
);

// Step 15: Login route - validate credentials and return JWT.
router.post(
    '/login',
    [
        body('email').isEmail().withMessage('Valid email is required'),
        body('password').notEmpty().withMessage('Password is required'),
    ],
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

            const { email, password } = req.body;
            const user = await User.findOne({ email });
            if (!user) return res.status(400).json({ error: 'Invalid credentials' });

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

            const token = jwt.sign(
                { user: { id: user.id, role: user.role } },
                env.jwtSecret,
                { expiresIn: '1h' }
            );

            return res.json({
                token,
                user: { id: user.id, username: user.username, email: user.email, role: user.role },
            });
        } catch (err) {
            console.error(err.message);
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    }
);

//get current user
router.get('/me', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        return res.json(user);
    }
    catch (err) {
        console.error(err.message);
        return res.status(500).json({ message: 'Internal Server Error' });
    }
});

// Step 16: Export auth router.
module.exports = router;