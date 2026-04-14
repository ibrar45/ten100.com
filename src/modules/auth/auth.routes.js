const express = require('express');
const User = require('../users/user.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../../config/env');
const guestOnly = require('../../middleware/guest-only.middleware');
const authMiddleware = require('../../middleware/auth.middleware');
const { authRouteLimiter } = require('../../middleware/rate-limit.middleware');
const { z } = require('zod');
const { validateBody } = require('../../middleware/validate.middleware');

const router = express.Router();

const registerSchema = z.object({
    username: z.string().min(3).max(30),
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(['TT', 'POT', 'HOT']),
});

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
});

router.post(
    '/register',
    guestOnly,
    authRouteLimiter,
    validateBody(registerSchema),
    async (req, res,) => {
        try {
            const { username, email, password, role } = req.validatedBody;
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

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            const newUser = new User({
                username,
                email,
                password: hashedPassword,
                role,
            });
            await newUser.save();

            const token = jwt.sign(
                { user: { id: newUser.id, role: newUser.role } },
                env.jwtSecret,
                { expiresIn: '1h' }
            );

            return res.status(201).json({
                token,
                success: true,
                message: 'User registered successfully',
                userType: newUser.role,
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
            return res.status(500).json({ message: 'Server error' });
        }
    }
);

router.post(
    '/login',
    guestOnly,
    authRouteLimiter,
    validateBody(loginSchema),
    async (req, res) => {
        try {
            const { email, password } = req.validatedBody;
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
                success: true,
                message: 'Login successful',
                userType: user.role,
                user: { id: user.id, username: user.username, email: user.email, role: user.role },
            });
        } catch (err) {
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    }
);

router.get('/me', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        return res.json({
            success: true,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
            },
        });
    }
    catch (err) {
        return res.status(500).json({ message: 'Internal Server Error' });
    }
});

module.exports = router;