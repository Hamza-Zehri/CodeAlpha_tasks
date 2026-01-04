const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User } = require('../models');

// Register
router.post('/register', async (req, res) => {
    console.log('Register request:', req.body);
    try {
        const { username, email, password } = req.body;
        const user = await User.create({ username, email, password });

        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.status(201).json({ token, user: { id: user.id, username, email } });
    } catch (err) {
        console.error('Register error:', err);
        res.status(400).json({ error: err.message });
    }
});

// Login
router.post('/login', async (req, res) => {
    console.log('Login request:', req.body);
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ where: { email } });
        console.log('User found:', user ? user.username : 'No');

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ token, user: { id: user.id, username: user.username, email: user.email } });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
