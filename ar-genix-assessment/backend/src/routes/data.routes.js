const express = require('express');
const router = express.Router();
const streamService = require('../services/stream.service');
const db = require('../db');


const validateData = require('../middleware/validator');

// Simulation of large dataset stream
router.get('/stream', (req, res) => {
    streamService(req, res);
});

// Example POST route to demonstrate custom validator middleware
const dataPointSchema = {
    username: { type: 'string', required: true, min: 3 },
    value: { type: 'number', required: true, min: 0, max: 1000 }
};

router.post('/data', validateData(dataPointSchema), async (req, res) => {
    const { username, value } = req.body;

    try {
        // Simple user lookup/create logic for demonstration
        // In a real app, this would be handled by auth middleware or separate user service
        let userResult = await db.query('SELECT id FROM users WHERE username = $1', [username]);
        let userId;

        if (userResult.rows.length === 0) {
            // Create new user on the fly for this assessment context
            const newUser = await db.query(
                'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id',
                [username, `${username}@example.com`, 'temp_hash_123']
            );
            userId = newUser.rows[0].id;
        } else {
            userId = userResult.rows[0].id;
        }

        // Insert data point
        const result = await db.query(
            'INSERT INTO data_points (user_id, value, status) VALUES ($1, $2, $3) RETURNING *',
            [userId, value, 'active']
        );

        res.status(201).json({
            message: 'Data point persisted successfully',
            data: result.rows[0]
        });
    } catch (err) {
        console.error('Database error:', err);
        res.status(500).json({ error: 'Internal server error processing data' });
    }
});

module.exports = router;
