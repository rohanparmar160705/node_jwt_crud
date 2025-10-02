// Server entry point for the backend API
// Sets up Express app, applies core middlewares, wires routes, and starts HTTP server
// Also initializes database connection and model synchronization via Sequelize

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables BEFORE importing anything that reads process.env
dotenv.config();

const { connectDB, syncDB } = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');


const app = express();

// Core middlewares
app.use(cors());
app.use(express.json());
// Parse JSON request bodies and enable CORS for cross-origin API calls

// Connect database
connectDB().then(() => syncDB()) // authenticate to MySQL then sync models to tables
.catch((error) => {
    // eslint-disable-next-line no-console
    console.error('Failed to connect to MySQL via Sequelize:', error.message);
    process.exit(1);
});

// Health check
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok' }); // lightweight readiness probe
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
// Mount feature routes under a common /api prefix

// 404 and error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT;
app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Server running on port http://localhost:5000`);
});

// End of server.js
// Exposes routes under /api, includes health endpoint, and centralized error handling


