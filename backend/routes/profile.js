
const express = require('express');
const db = require('../config/db');
const verifyToken = require('../middleware/authMiddleware');

const router = express.Router();


// GET USER PROFILE
router.get('/:userId', async (req, res) => {
    try {
        const userId = Number(req.params.userId);

        const [users] = await db.query(
            `SELECT
                users.id,
                users.username,
                users.email,
                users.bio,
                users.created_at,
                (SELECT COUNT(*) FROM posts
                 WHERE posts.user_id = users.id) AS totalPosts,
                (SELECT COUNT(*) FROM followers
                 WHERE followers.following_id = users.id) AS totalFollowers,
                (SELECT COUNT(*) FROM followers
                 WHERE followers.follower_id = users.id) AS totalFollowing
             FROM users
             WHERE users.id = ?`,
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.json(users[0]);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to fetch profile'
        });
    }
});


// UPDATE YOUR PROFILE BIO
router.put('/bio', verifyToken, async (req, res) => {
    try {
        const { bio } = req.body;

        if (typeof bio !== 'string') {
            return res.status(400).json({
                message: 'Please provide a valid bio'
            });
        }

        const [result] = await db.query(
            'UPDATE users SET bio = ? WHERE id = ?',
            [bio.trim(), req.userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.json({
            message: 'Profile updated successfully!'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to update profile'
        });
    }
});

module.exports = router;
