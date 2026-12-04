const express = require('express');
const cors = require('cors');
const path = require('path');

require('dotenv').config({ path: './backend/.env' });

const db = require('./config/db');
const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const likeRoutes = require('./routes/likes');
const commentRoutes = require('./routes/comments');
const followerRoutes = require('./routes/followers');
const profileRoutes = require('./routes/profile');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/likes', likeRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/followers', followerRoutes);
app.use('/api/profile', profileRoutes);


// Serve frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Home route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Test database connection
app.get('/test-db', async (req, res) => {
    try {
        const [result] = await db.query('SELECT 1');

        res.json({
            message: 'Database connected successfully!',
            result: result
        });

    } catch (error) {
        res.status(500).json({
            message: 'Database connection failed',
            error: error.message
        });
    }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});