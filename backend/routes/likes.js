
const express = require('express');
const db = require('../config/db');
const verifyToken = require('../middleware/authMiddleware');

const router = express.Router();


// LIKE A POST
router.post('/:postId', verifyToken, async (req, res) => {
    try {
        const postId = req.params.postId;
        const userId = req.userId;

        // Check whether post exists
        const [posts] = await db.query(
            'SELECT id FROM posts WHERE id = ?',
            [postId]
        );

        if (posts.length === 0) {
            return res.status(404).json({
                message: 'Post not found'
            });
        }

        // Insert like
        const [result] = await db.query(
            'INSERT IGNORE INTO likes (post_id, user_id) VALUES (?, ?)',
            [postId, userId]
        );

        if (result.affectedRows === 0) {
            return res.json({
                message: 'You have already liked this post'
            });
        }

        res.status(201).json({
            message: 'Post liked successfully!'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to like post'
        });
    }
});


// UNLIKE A POST
router.delete('/:postId', verifyToken, async (req, res) => {
    try {
        const postId = req.params.postId;
        const userId = req.userId;

        const [result] = await db.query(
            'DELETE FROM likes WHERE post_id = ? AND user_id = ?',
            [postId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'You have not liked this post'
            });
        }

        res.json({
            message: 'Post unliked successfully!'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to unlike post'
        });
    }
});


// GET TOTAL LIKES OF A POST
router.get('/:postId', async (req, res) => {
    try {
        const postId = req.params.postId;

        const [result] = await db.query(
            'SELECT COUNT(*) AS totalLikes FROM likes WHERE post_id = ?',
            [postId]
        );

        res.json({
            postId: postId,
            totalLikes: result[0].totalLikes
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to get likes'
        });
    }
});

module.exports = router;
