const express = require('express');
const cors = require('cors');
const { initializeDb } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors());

// Parse requests of content-type - application/json
app.use(express.json());

// Initialize Database Schema and Seeds
initializeDb().then(() => {
  console.log('Database initialization completed.');
}).catch((err) => {
  console.error('Failed to initialize database:', err);
});

// Root Health Check Route
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Leave Approval API is running.' });
});

// Register API Routes
app.use('/auth', authRoutes);
app.use('/leave', leaveRoutes);

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err.stack);
  res.status(500).json({
    error: 'An unexpected server error occurred.',
    details: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
