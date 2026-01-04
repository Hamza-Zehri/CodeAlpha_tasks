const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { Post, User, Comment } = require('../models');
const auth = require('../middleware/auth');

// Multer Config for Image Uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});

const upload = multer({ storage });

// Create a Post
router.post('/', auth, upload.single('image'), async (req, res) => {
    try {
        const { content } = req.body;
        const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
        const post = await Post.create({ content, imageUrl, userId: req.userId });
        res.status(201).json(post);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Get all Posts (Feed)
router.get('/', async (req, res) => {
    try {
        const posts = await Post.findAll({
            include: [
                { model: User, attributes: ['username', 'profilePic'] },
                {
                    model: Comment,
                    include: [{ model: User, attributes: ['username', 'profilePic'] }]
                },
                { model: User, as: 'LikedBy', attributes: ['id'] }
            ],
            order: [['createdAt', 'DESC']],
        });
        res.json(posts);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add a Comment
router.post('/:postId/comment', auth, async (req, res) => {
    try {
        const { content } = req.body;
        const comment = await Comment.create({
            content,
            userId: req.userId,
            postId: req.params.postId,
        });
        res.status(201).json(comment);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Like/Unlike a Post
router.post('/:postId/like', auth, async (req, res) => {
    try {
        const post = await Post.findByPk(req.params.postId);
        if (!post) return res.status(404).json({ error: 'Post not found' });

        const user = await User.findByPk(req.userId);
        const hasLiked = await post.hasLikedBy(user);

        if (hasLiked) {
            await post.removeLikedBy(user);
            res.json({ liked: false });
        } else {
            await post.addLikedBy(user);
            res.json({ liked: true });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete a Post
router.delete('/:postId', auth, async (req, res) => {
    try {
        const post = await Post.findByPk(req.params.postId);
        if (!post) return res.status(404).json({ error: 'Post not found' });

        if (post.userId !== req.userId) {
            return res.status(403).json({ error: 'Unauthorized to delete this post' });
        }

        await post.destroy();
        res.json({ message: 'Post deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
