
console.log("AUTH ROUTES LOADED");

const express = require('express');
const router = express.Router();

const verifyToken = require('../middleware/verifyToken');

const { register, login } = require('../controllers/authController');

const validateRegister = require('../middleware/validateRegister');
const validateLogin = require('../middleware/validateLogin');
const { authLimiter } = require('../middleware/rateLimiter');

// Register
router.post('/register', authLimiter, validateRegister, register);

// Login
router.post('/login', authLimiter, validateLogin, login);

// Protected Profile
router.get('/profile', verifyToken, (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Access granted',
        user: req.user
    });
});

module.exports = router;
