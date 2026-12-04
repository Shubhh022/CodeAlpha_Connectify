
const express = require('express');
const db = require('../config/db');
const verifyToken = require('../middleware/authMiddleware');

const router = express.Router();


// CREATE A POST
router.post('/', verifyToken, async (req, res) => {
    try {
        const { content } = req.body;

        if (!content || !content.trim()) {
            return res.status(400).json({
                message: 'Post content cannot be empty'
            });
        }

        const [result] = await db.query(
            'INSERT INTO posts (user_id, content) VALUES (?, ?)',
            [req.userId, content.trim()]
        );

        res.status(201).json({
            message: 'Post created successfully!',
            postId: result.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to create post'
        });
    }
});


// GET ALL POSTS WITH LIKE COUNT
router.get('/', async (req, res) => {
    try {
        const [posts] = await db.query(`
            SELECT
                posts.id,
                posts.content,
                posts.created_at,
                users.id AS user_id,
                users.username,
                (SELECT COUNT(*)
                 FROM likes
                 WHERE likes.post_id = posts.id) AS totalLikes
            FROM posts
            JOIN users ON posts.user_id = users.id
            ORDER BY posts.created_at DESC
        `);

        res.json(posts);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to fetch posts'
        });
    }
});


// GET POSTS OF A PARTICULAR USER
router.get('/user/:id', async (req, res) => {
    try {
        const userId = req.params.id;

        const [posts] = await db.query(
            `SELECT
                posts.*,
                users.username,
                (SELECT COUNT(*)
                 FROM likes
                 WHERE likes.post_id = posts.id) AS totalLikes
             FROM posts
             JOIN users ON posts.user_id = users.id
             WHERE posts.user_id = ?
             ORDER BY posts.created_at DESC`,
            [userId]
        );

        res.json(posts);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to fetch user posts'
        });
    }
});


// DELETE YOUR OWN POST
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const postId = req.params.id;

        const [result] = await db.query(
            'DELETE FROM posts WHERE id = ? AND user_id = ?',
            [postId, req.userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Post not found or you are not allowed to delete it'
            });
        }

        res.json({
            message: 'Post deleted successfully!'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to delete post'
        });
    }
});


module.exports = router;
