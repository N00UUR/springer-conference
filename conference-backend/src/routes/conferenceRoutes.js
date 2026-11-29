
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

// GET all conferences
router.get('/', getAllConferences);

// GET conference by ID
router.get('/:id', getConferenceById);

// POST - Create conference
router.post('/', validateConference, createConference);

// PUT - Update conference
router.put('/:id', validateConference, updateConference);

// DELETE - Delete conference
router.delete('/:id', deleteConference);

module.exports = router;
