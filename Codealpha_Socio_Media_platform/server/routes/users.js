const express = require('express');
const router = express.Router();
const { User, Post, Comment, sequelize } = require('../models');
const { Op } = require('sequelize');
const auth = require('../middleware/auth');

// Get User Profile
router.get('/:username', async (req, res) => {
    try {
        const user = await User.findOne({
            where: { username: req.params.username },
            attributes: { exclude: ['password'] },
            include: [
                { model: Post, order: [['createdAt', 'DESC']] },
                { model: User, as: 'Followers', attributes: ['id', 'username', 'profilePic'] },
                { model: User, as: 'Following', attributes: ['id', 'username', 'profilePic'] },
            ],
        });

        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Follow/Unfollow User
router.post('/:userId/follow', auth, async (req, res) => {
    try {
        if (req.params.userId == req.userId) {
            return res.status(400).json({ error: 'You cannot follow yourself' });
        }

        const userToFollow = await User.findByPk(req.params.userId);
        const currentUser = await User.findByPk(req.userId);

        if (!userToFollow) return res.status(404).json({ error: 'User not found' });

        const isFollowing = await currentUser.hasFollowing(userToFollow);

        if (isFollowing) {
            await currentUser.removeFollowing(userToFollow);
            res.json({ following: false });
        } else {
            await currentUser.addFollowing(userToFollow);
            res.json({ following: true });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Search Users
router.get('/search/:query', async (req, res) => {
    try {
        const users = await User.findAll({
            where: {
                username: { [Op.like]: `%${req.params.query}%` }
            },
            attributes: ['id', 'username', 'profilePic', 'bio'],
            limit: 10
        });
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update Profile
router.put('/profile', auth, async (req, res) => {
    try {
        const { bio, profilePic } = req.body;
        const user = await User.findByPk(req.userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        user.bio = bio !== undefined ? bio : user.bio;
        user.profilePic = profilePic !== undefined ? profilePic : user.profilePic;

        await user.save();
        res.json({ id: user.id, username: user.username, bio: user.bio, profilePic: user.profilePic });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Suggested Users (For Trending Section)
router.get('/meta/suggestions', auth, async (req, res) => {
    try {
        const suggestions = await User.findAll({
            where: { id: { [Op.ne]: req.userId } },
            limit: 5,
            attributes: ['id', 'username', 'profilePic']
        });
        res.json(suggestions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
