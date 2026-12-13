
const express = require('express');

const app = express();

console.log("APP.JS LOADED");

app.use(express.json());

// Import routes
const conferenceRoutes = require('./routes/conferenceRoutes');
const authRoutes = require('./routes/authRoutes');
const paperRoutes = require('./routes/paperRoutes');
const registrationRoutes = require('./routes/registrationRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const refundRoutes = require('./routes/refundRoutes');

// Import error handler
const errorHandler = require('./middleware/errorHandler');

// Routes
app.use('/api/conferences', conferenceRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/papers', paperRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/refunds', refundRoutes);

// Global Error Handler
app.use(errorHandler);

module.exports = app;
