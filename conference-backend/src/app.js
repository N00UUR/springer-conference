
const express = require('express');

const app = express();

console.log("APP.JS LOADED");

app.use(express.json());

// Import routes
const conferenceRoutes = require('./routes/conferenceRoutes');
const authRoutes = require('./routes/authRoutes');

// Import error handler
const errorHandler = require('./middleware/errorHandler');

// Routes
app.use('/api/conferences', conferenceRoutes);
app.use('/api/auth', authRoutes);


// Global Error Handler
app.use(errorHandler);

module.exports = app;




