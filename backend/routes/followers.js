
const express = require('express');
const db = require('../config/db');
const verifyToken = require('../middleware/authMiddleware');

const router = express.Router();


// FOLLOW A USER
router.post('/:userId', verifyToken, async (req, res) => {
    try {
        const followerId = req.userId;
        const followingId = Number(req.params.userId);

        if (!Number.isInteger(followingId) || followingId <= 0) {
            return res.status(400).json({
                message: 'Invalid user ID'
            });
        }

        if (followerId === followingId) {
            return res.status(400).json({
                message: 'You cannot follow yourself'
            });
        }

        // Check whether target user exists
        const [users] = await db.query(
            'SELECT id FROM users WHERE id = ?',
            [followingId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        // Insert follow relationship
        const [result] = await db.query(
            'INSERT IGNORE INTO followers (follower_id, following_id) VALUES (?, ?)',
            [followerId, followingId]
        );

        if (result.affectedRows === 0) {
            return res.json({
                message: 'You are already following this user'
            });
        }

        res.status(201).json({
            message: 'User followed successfully!'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to follow user'
        });
    }
});


// UNFOLLOW A USER
router.delete('/:userId', verifyToken, async (req, res) => {
    try {
        const followerId = req.userId;
        const followingId = Number(req.params.userId);

        const [result] = await db.query(
            'DELETE FROM followers WHERE follower_id = ? AND following_id = ?',
            [followerId, followingId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'You are not following this user'
            });
        }

        res.json({
            message: 'User unfollowed successfully!'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to unfollow user'
        });
    }
});


// GET FOLLOWER AND FOLLOWING COUNTS
router.get('/:userId', async (req, res) => {
    try {
        const userId = Number(req.params.userId);

        const [followers] = await db.query(
            'SELECT COUNT(*) AS totalFollowers FROM followers WHERE following_id = ?',
            [userId]
        );

        const [following] = await db.query(
            'SELECT COUNT(*) AS totalFollowing FROM followers WHERE follower_id = ?',
            [userId]
        );

        res.json({
            userId: userId,
            totalFollowers: followers[0].totalFollowers,
            totalFollowing: following[0].totalFollowing
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to get follow details'
        });
    }
});

module.exports = router;
