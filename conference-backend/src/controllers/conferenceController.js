
const db = require('../config/db');

const getValidId = (id) => {
    const parsedId = Number(id);

    return Number.isInteger(parsedId) && parsedId > 0
        ? parsedId
        : null;
};

// GET all conferences
const getAllConferences = async (req, res, next) => {
    try {
        const [conferences] = await db.query(`
            SELECT
                conference_id AS id,
                name,
                location,
                year,
                cmt_submission_link AS cmtSubmissionLink
            FROM CONFERENCE
            ORDER BY conference_id
        `);

        return res.status(200).json({
            success: true,
            conferences
        });
    } catch (error) {
        next(error);
    }
};

// GET conference by ID
const getConferenceById = async (req, res, next) => {
    try {
        const id = getValidId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Invalid conference ID'
            });
        }

        const [rows] = await db.query(`
            SELECT
                conference_id AS id,
                name,
                location,
                year,
                cmt_submission_link AS cmtSubmissionLink
            FROM CONFERENCE
            WHERE conference_id = ?
        `, [id]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Conference not found'
            });
        }

        return res.status(200).json({
            success: true,
            conference: rows[0]
        });
    } catch (error) {
        next(error);
    }
};

// POST - Create conference
const createConference = async (req, res, next) => {
    try {
        const { name, location, year, cmtSubmissionLink } = req.body;

        const [result] = await db.query(`
            INSERT INTO CONFERENCE
                (name, location, year, cmt_submission_link)
            VALUES (?, ?, ?, ?)
        `, [
            name,
            location,
            year,
            cmtSubmissionLink || null
        ]);

        const [rows] = await db.query(`
            SELECT
                conference_id AS id,
                name,
                location,
                year,
                cmt_submission_link AS cmtSubmissionLink
            FROM CONFERENCE
            WHERE conference_id = ?
        `, [result.insertId]);

        return res.status(201).json({
            success: true,
            message: 'Conference created successfully',
            conference: rows[0]
        });
    } catch (error) {
        next(error);
    }
};

// PUT - Update conference
const updateConference = async (req, res, next) => {
    try {
        const id = getValidId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Invalid conference ID'
            });
        }

        const { name, location, year, cmtSubmissionLink } = req.body;

        const [result] = await db.query(`
            UPDATE CONFERENCE
            SET
                name = ?,
                location = ?,
                year = ?,
                cmt_submission_link = ?
            WHERE conference_id = ?
        `, [
            name,
            location,
            year,
            cmtSubmissionLink || null,
            id
        ]);

        const [rows] = await db.query(`
            SELECT
                conference_id AS id,
                name,
                location,
                year,
                cmt_submission_link AS cmtSubmissionLink
            FROM CONFERENCE
            WHERE conference_id = ?
        `, [id]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Conference not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Conference updated successfully',
            conference: rows[0]
        });
    } catch (error) {
        next(error);
    }
};

// DELETE - Delete conference
const deleteConference = async (req, res, next) => {
    try {
        const id = getValidId(req.params.id);

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Invalid conference ID'
            });
        }

        const [result] = await db.query(`
            DELETE FROM CONFERENCE
            WHERE conference_id = ?
        `, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: 'Conference not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Conference deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllConferences,
    getConferenceById,
    createConference,
    updateConference,
    deleteConference
};
