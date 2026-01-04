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

// Get comments for a task
router.get('/:taskId', auth, async (req, res) => {
    const db = req.app.get('db');
    try {
        const comments = await db.all(`
            SELECT c.*, u.username, u.avatar
            FROM comments c
            JOIN users u ON c.user_id = u.id
            WHERE c.task_id = ?
            ORDER BY c.created_at ASC
        `, [req.params.taskId]);
        res.json(comments);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Add comment
router.post('/', auth, async (req, res) => {
    const { task_id, content } = req.body;
    const db = req.app.get('db');
    const io = req.app.get('io');

    try {
        const task = await db.get('SELECT project_id FROM tasks WHERE id = ?', [task_id]);
        if (!task) return res.status(404).json({ error: 'Task not found' });

        const result = await db.run(
            'INSERT INTO comments (task_id, user_id, content) VALUES (?, ?, ?)',
            [task_id, req.user.id, content]
        );

        const comment = await db.get(`
            SELECT c.*, u.username, u.avatar
            FROM comments c
            JOIN users u ON c.user_id = u.id
            WHERE c.id = ?
        `, [result.lastID]);

        io.to(`project_${task.project_id}`).emit('comment_added', { task_id, comment });
        res.status(201).json(comment);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
