

const express = require('express');
const router = express.Router();

const {
    getAllConferences,
    getConferenceById,
    createConference,
    updateConference,
    deleteConference
} = require('../controllers/conferenceController');

const validateConference = require('../middleware/validateConference');
const verifyToken = require('../middleware/verifyToken');
const verifyAdmin = require('../middleware/verifyAdmin');

// Public routes
router.get('/', getAllConferences);
router.get('/:id', getConferenceById);

// Admin-only routes
router.post('/', verifyToken, verifyAdmin, validateConference, createConference);
router.put('/:id', verifyToken, verifyAdmin, validateConference, updateConference);
router.delete('/:id', verifyToken, verifyAdmin, deleteConference);

module.exports = router;
