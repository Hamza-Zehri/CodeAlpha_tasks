const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_key';

const auth = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

// Search users
router.get('/search', auth, async (req, res) => {
    let { q } = req.query;
    if (!q) return res.json([]);
    q = q.trim();
    const db = req.app.get('db');
    try {
        console.log('Searching for:', q, 'Excluding:', req.user.id);
        // Using LOWER and explicit comparison to be sure
        const users = await db.all(
            'SELECT id, username, email, avatar FROM users WHERE (LOWER(username) LIKE LOWER(?) OR LOWER(email) LIKE LOWER(?)) AND id != ? LIMIT 10',
            [`%${q}%`, `%${q}%`, req.user.id]
        );
        console.log('Found users:', users.length);
        res.json(users);
    } catch (error) {
        console.error('Search error:', error);
        res.status(500).json({ error: 'Server error' });
    }
});

// DEBUG: Get all users (remove in production)
router.get('/all-debug', auth, async (req, res) => {
    const db = req.app.get('db');
    try {
        const users = await db.all('SELECT id, username, email FROM users');
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
