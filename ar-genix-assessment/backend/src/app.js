const express = require('express');
const cors = require('cors');
const dataRoutes = require('./routes/data.routes');
const rateLimiter = require('./middleware/rateLimiter');

require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(rateLimiter);

app.use('/api', dataRoutes);

app.get('/', (req, res) => {
    res.send('AR Genix Assessment API is running');
});

module.exports = app;
