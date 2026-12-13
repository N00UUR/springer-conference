
const express = require('express');
const router = express.Router();

const verifyToken = require('../middleware/verifyToken');

const {
    createRefund,
    getMyRefunds
} = require('../controllers/refundController');

// All refund routes require authentication
router.use(verifyToken);

// GET - Get logged-in participant's refunds
router.get('/my-refunds', getMyRefunds);

// POST - Create a refund request
router.post('/', createRefund);

module.exports = router;
