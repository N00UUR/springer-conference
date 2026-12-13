
const express = require('express');
const router = express.Router();

const verifyToken = require('../middleware/verifyToken');

const {
    createPayment,
    getMyPayments
} = require('../controllers/paymentController');

// All payment routes require authentication
router.use(verifyToken);

// GET - Get logged-in participant's payments
router.get('/my-payments', getMyPayments);

// POST - Create a payment request
router.post('/', createPayment);

module.exports = router;
