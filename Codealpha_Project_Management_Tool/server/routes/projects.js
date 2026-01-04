const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_key';

// Middleware to authenticate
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

// Get all projects for current user
router.get('/', auth, async (req, res) => {
    const db = req.app.get('db');
    try {
        const projects = await db.all(`
            SELECT p.* FROM projects p
            JOIN project_members pm ON p.id = pm.project_id
            WHERE pm.user_id = ?
        `, [req.user.id]);
        res.json(projects);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Create project
router.post('/', auth, async (req, res) => {
    const { name, description } = req.body;
    const db = req.app.get('db');
    try {
        const result = await db.run(
            'INSERT INTO projects (name, description, owner_id) VALUES (?, ?, ?)',
            [name, description, req.user.id]
        );
        const projectId = result.lastID;

        // Add owner as member
        await db.run(
            'INSERT INTO project_members (project_id, user_id, role) VALUES (?, ?, ?)',
            [projectId, req.user.id, 'owner']
        );

        // Create default columns
        const defaultColumns = ['To Do', 'In Progress', 'Done'];
        for (let i = 0; i < defaultColumns.length; i++) {
            await db.run(
                'INSERT INTO columns (project_id, name, position) VALUES (?, ?, ?)',
                [projectId, defaultColumns[i], i]
            );
        }

        const project = await db.get('SELECT * FROM projects WHERE id = ?', [projectId]);
        res.status(201).json(project);
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Get project details with columns and tasks
router.get('/:id', auth, async (req, res) => {
    const db = req.app.get('db');
    try {
        const project = await db.get('SELECT * FROM projects WHERE id = ?', [req.params.id]);
        if (!project) return res.status(404).json({ error: 'Project not found' });

        const columns = await db.all('SELECT * FROM columns WHERE project_id = ? ORDER BY position', [req.params.id]);

        for (let column of columns) {
            column.tasks = await db.all(`
                SELECT t.*, u.username as assignee_name, u.avatar as assignee_avatar
                FROM tasks t
                LEFT JOIN users u ON t.assigned_to = u.id
                WHERE t.column_id = ?
                ORDER BY t.position
            `, [column.id]);
        }

        const members = await db.all(`
            SELECT u.id, u.username, u.email, u.avatar, pm.role
            FROM users u
            JOIN project_members pm ON u.id = pm.user_id
            WHERE pm.project_id = ?
        `, [req.params.id]);

        res.json({ ...project, columns, members });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

// Add member to project
router.post('/:id/members', auth, async (req, res) => {
    const { user_id, role } = req.body;
    const db = req.app.get('db');
    try {
        // Check if user is already a member
        const existing = await db.get(
            'SELECT * FROM project_members WHERE project_id = ? AND user_id = ?',
            [req.params.id, user_id]
        );
        if (existing) return res.status(400).json({ error: 'User is already a member' });

        await db.run(
            'INSERT INTO project_members (project_id, user_id, role) VALUES (?, ?, ?)',
            [req.params.id, user_id, role || 'member']
        );

        const newUser = await db.get('SELECT id, username, email, avatar FROM users WHERE id = ?', [user_id]);
        res.status(201).json({ ...newUser, role: role || 'member' });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
