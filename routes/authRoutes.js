// Auth routes (signup/login)
// Validates input, persists users, and issues JWT tokens for authentication
// Uses Sequelize User model and bcrypt hashing via model hooks
const express = require('express');
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

function generateToken(id) {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1d' });
}

// Signup
router.post(
    '/signup',
    [
        // Enhanced validation with formatting rules
        body('firstName').notEmpty().withMessage('First name is required')
            .matches(/^[A-Za-z\s]+$/).withMessage('First name should contain only alphabets'),
        body('lastName').notEmpty().withMessage('Last name is required')
            .matches(/^[A-Za-z\s]+$/).withMessage('Last name should contain only alphabets'),
        body('email').isEmail().withMessage('Valid email is required'),
        body('password').isLength({ min: 6 }).withMessage('Password min length is 6')
    ],
    async (req, res) => {
        // 1) Validate request body
        const errors = validationResult(req); // collect validation results
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        // 2) Extract fields from request
        const { firstName, lastName, email, phone, password } = req.body;
        // 3) Ensure email is unique before creating
        const existing = await User.findOne({ where: { email } }); // app-level uniqueness check
        if (existing) return res.status(400).json({ message: 'Email already in use' });

        // 4) Create user (password will be hashed by model hook)
        const user = await User.create({ firstName, lastName, email, phone, password });
        // Create JWT for the newly registered user
        const token = generateToken(user.id);
        // 5) Respond with safe user fields and token
        return res.status(201).json({
            user: {
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phone: user.phone
            },
            token
        });
    }
);

// Login
router.post(
    '/login',
    [body('email').isEmail(), body('password').notEmpty()], // minimal validation
    async (req, res) => {
        // 1) Validate request body
        const errors = validationResult(req); // collect validation results
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        // 2) Lookup user by email
        const { email, password } = req.body;
        const user = await User.findOne({ where: { email } }); // lookup by unique email
        if (!user) return res.status(400).json({ message: 'Invalid credentials' });

        // 3) Verify password using bcrypt
        const isMatch = await user.comparePassword(password); // bcrypt comparison
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

        // 4) Issue JWT and return safe user fields
        const token = generateToken(user.id); // issue JWT for session
        return res.json({
            user: {
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phone: user.phone
            },
            token
        });
    }
);

module.exports = router;

// End of routes/authRoutes.js
// Mount under /api/auth in server.js


