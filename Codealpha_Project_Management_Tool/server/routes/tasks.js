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

// Create task
router.post('/', auth, async (req, res) => {
    const { column_id, project_id, title, description, priority, due_date, assigned_to } = req.body;
    const db = req.app.get('db');
    const io = req.app.get('io');

    try {
        const lastTask = await db.get('SELECT MAX(position) as maxPos FROM tasks WHERE column_id = ?', [column_id]);
        const position = (lastTask.maxPos || 0) + 1;

        const result = await db.run(`
            INSERT INTO tasks (column_id, project_id, title, description, priority, due_date, assigned_to, position)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [column_id, project_id, title, description, priority, due_date, assigned_to, position]);

        const task = await db.get(`
            SELECT t.*, u.username as assignee_name, u.avatar as assignee_avatar
            FROM tasks t
            LEFT JOIN users u ON t.assigned_to = u.id
            WHERE t.id = ?
        `, [result.lastID]);

        io.to(`project_${project_id}`).emit('task_created', task);
        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Update task (including moving columns)
router.patch('/:id', auth, async (req, res) => {
    const { column_id, title, description, priority, due_date, assigned_to, position } = req.body;
    const db = req.app.get('db');
    const io = req.app.get('io');

    try {
        const oldTask = await db.get('SELECT * FROM tasks WHERE id = ?', [req.params.id]);
        if (!oldTask) return res.status(404).json({ error: 'Task not found' });

        await db.run(`
            UPDATE tasks SET 
                column_id = COALESCE(?, column_id),
                title = COALESCE(?, title),
                description = COALESCE(?, description),
                priority = COALESCE(?, priority),
                due_date = COALESCE(?, due_date),
                assigned_to = COALESCE(?, assigned_to),
                position = COALESCE(?, position)
            WHERE id = ?
        `, [column_id, title, description, priority, due_date, assigned_to, position, req.params.id]);

        const updatedTask = await db.get(`
            SELECT t.*, u.username as assignee_name, u.avatar as assignee_avatar
            FROM tasks t
            LEFT JOIN users u ON t.assigned_to = u.id
            WHERE t.id = ?
        `, [req.params.id]);

        io.to(`project_${oldTask.project_id}`).emit('task_updated', updatedTask);
        res.json(updatedTask);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
