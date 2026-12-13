
const express = require('express');
const router = express.Router();

const verifyToken = require('../middleware/verifyToken');

const {
    getAvailableFees,
    createRegistration,
    getMyRegistration
} = require('../controllers/registrationController');

// All registration routes require authentication
router.use(verifyToken);

// GET - Available registration fees
router.get('/fees', getAvailableFees);

// GET - Logged-in participant's registration
router.get('/my-registration', getMyRegistration);

// POST - Create registration
router.post('/', createRegistration);

module.exports = router;
