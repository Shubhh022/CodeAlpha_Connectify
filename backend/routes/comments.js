
const express = require('express');
const db = require('../config/db');
const verifyToken = require('../middleware/authMiddleware');

const router = express.Router();


// ADD A COMMENT
router.post('/:postId', verifyToken, async (req, res) => {
    try {
        const postId = req.params.postId;
        const userId = req.userId;
        const { content } = req.body;

        if (!content || !content.trim()) {
            return res.status(400).json({
                message: 'Comment cannot be empty'
            });
        }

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

        // Save comment
        const [result] = await db.query(
            'INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)',
            [postId, userId, content.trim()]
        );

        res.status(201).json({
            message: 'Comment added successfully!',
            commentId: result.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to add comment'
        });
    }
});


// GET COMMENTS OF A POST
router.get('/:postId', async (req, res) => {
    try {
        const postId = req.params.postId;

        const [comments] = await db.query(
            `SELECT
                comments.id,
                comments.content,
                comments.created_at,
                users.id AS user_id,
                users.username
             FROM comments
             JOIN users ON comments.user_id = users.id
             WHERE comments.post_id = ?
             ORDER BY comments.created_at ASC`,
            [postId]
        );

        res.json(comments);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to fetch comments'
        });
    }
});


// DELETE YOUR OWN COMMENT
router.delete('/:commentId', verifyToken, async (req, res) => {
    try {
        const commentId = req.params.commentId;
        const userId = req.userId;

        const [result] = await db.query(
            'DELETE FROM comments WHERE id = ? AND user_id = ?',
            [commentId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Comment not found or you cannot delete it'
            });
        }

        res.json({
            message: 'Comment deleted successfully!'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to delete comment'
        });
    }
});

module.exports = router;
