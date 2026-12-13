
const express = require('express');
const router = express.Router();

const verifyToken = require('../middleware/verifyToken');

const {
    createPaper,
    getMyPapers,
    getMyPaperById
} = require('../controllers/paperController');

const validatePaper = require('../middleware/validatePaper');

// All paper routes require authentication
router.use(verifyToken);

// GET - Get logged-in user's papers
router.get('/', getMyPapers);

// GET - Get one paper by ID
router.get('/:id', getMyPaperById);

// POST - Register a paper
router.post('/', validatePaper, createPaper);

module.exports = router;
