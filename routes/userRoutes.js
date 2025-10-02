// User CRUD routes (protected)
// Implements create, list, retrieve, update, and delete for users
// Validates inputs and enforces email uniqueness with Sequelize
const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Create user (admin-like; still requires token)
router.post(
    '/',
    protect,
    [
        // Require names, valid email and a minimum password length
        body('firstName').notEmpty().withMessage('First name is required')
            .matches(/^[A-Za-z\s]+$/).withMessage('First name should contain only alphabets'),
        body('lastName').notEmpty().withMessage('Last name is required')
            .matches(/^[A-Za-z\s]+$/).withMessage('Last name should contain only alphabets'),
        body('email').isEmail(),
        body('password').isLength({ min: 6 })
    ],
    async (req, res) => {
        // 1) Validate request body
        const errors = validationResult(req); // collect validation results
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

        // 2) Extract fields and check email uniqueness
        const { firstName, lastName, email, phone, password } = req.body;
        const exists = await User.findOne({ where: { email } }); // app-level uniqueness check
        if (exists) return res.status(400).json({ message: 'Email already in use' });
        // 3) Create the user (password hashed by hook)
        const user = await User.create({ firstName, lastName, email, phone, password });
        res.status(201).json({ id: user.id });
    }
);

// Read all users
router.get('/', protect, async (req, res) => {
    // Fetch all users without the password field for safety
    const users = await User.findAll({ attributes: { exclude: ['password'] } });
    res.json(users);
});

// Read single user
router.get('/:id', protect, async (req, res) => {
    // Fetch a single user by primary key
    const user = await User.findByPk(req.params.id, { attributes: { exclude: ['password'] } });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
});

// Update user
router.put(
    '/:id',
    protect,
    [
        body('email').optional().isEmail(),
        body('password').optional().isLength({ min: 6 })
    ],
    async (req, res) => {
        // 1) Validate request body
        const errors = validationResult(req); // collect validation results
        if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

        // 2) Check email uniqueness for updates (exclude current record)
        const updates = { ...req.body };
        if (updates.email) {
            const exists = await User.findOne({ where: { email: updates.email, id: { [require('sequelize').Op.ne]: req.params.id } } });
            if (exists) return res.status(400).json({ message: 'Email already in use' });
        }

        // 3) Load target user and apply changes
        const user = await User.findByPk(req.params.id); // retrieve existing row
        if (!user) return res.status(404).json({ message: 'User not found' });

        Object.assign(user, updates);
        // 4) Persist changes (hooks will hash changed password)
        await user.save(); // hooks will hash changed password
        res.json({ message: 'Updated' });
    }
);

// Delete user
router.delete('/:id', protect, async (req, res) => {
    // Delete by primary key
    const user = await User.findByPk(req.params.id); // lookup by id
    if (!user) return res.status(404).json({ message: 'User not found' });
    await user.destroy(); // hard delete row
    res.json({ message: 'Deleted' });
});

module.exports = router;

// End of routes/userRoutes.js
// Consider adding pagination and standardized error shapes


