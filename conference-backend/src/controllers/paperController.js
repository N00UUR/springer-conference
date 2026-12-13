
const db = require('../config/db');

// POST - Register a paper submitted through CMT
const createPaper = async (req, res, next) => {
    let connection;

    try {
        const { cmt_paper_id, paper_title, scientific_track_name } = req.body;
        const participant_id = req.user.participant_id;

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [paperResult] = await connection.query(
            `INSERT INTO PAPER
            (cmt_paper_id, paper_title, scientific_track_name)
            VALUES (?, ?, ?)`,
            [
                cmt_paper_id.trim(),
                paper_title.trim(),
                scientific_track_name?.trim() || null
            ]
        );

        const paper_id = paperResult.insertId;

        await connection.query(
            `INSERT INTO PAPER_AUTHOR (paper_id, participant_id)
            VALUES (?, ?)`,
            [paper_id, participant_id]
        );

        await connection.commit();

        return res.status(201).json({
            success: true,
            message: 'Paper registered successfully',
            paper: {
                paper_id,
                cmt_paper_id: cmt_paper_id.trim(),
                paper_title: paper_title.trim(),
                scientific_track_name: scientific_track_name?.trim() || null,
                acceptance_status: 'NOT_VERIFIED',
                participant_id
            }
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'This CMT Paper ID is already registered'
            });
        }

        next(error);

    } finally {
        if (connection) {
            connection.release();
        }
    }
};

// GET - Get papers belonging to the logged-in participant
const getMyPapers = async (req, res, next) => {
    try {
        const participant_id = req.user.participant_id;

        const [papers] = await db.query(
            `SELECT
                p.paper_id,
                p.cmt_paper_id,
                p.paper_title,
                p.scientific_track_name,
                p.acceptance_status,
                p.verified_at
            FROM PAPER p
            INNER JOIN PAPER_AUTHOR pa
                ON p.paper_id = pa.paper_id
            WHERE pa.participant_id = ?
            ORDER BY p.paper_id DESC`,
            [participant_id]
        );

        return res.status(200).json({
            success: true,
            count: papers.length,
            papers
        });

    } catch (error) {
        next(error);
    }
};

// GET - Get one paper belonging to the logged-in participant
const getMyPaperById = async (req, res, next) => {
    try {
        const participant_id = req.user.participant_id;
        const paper_id = Number(req.params.id);

        if (!Number.isInteger(paper_id) || paper_id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid paper ID'
            });
        }

        const [papers] = await db.query(
            `SELECT
                p.paper_id,
                p.cmt_paper_id,
                p.paper_title,
                p.scientific_track_name,
                p.acceptance_status,
                p.verified_at
            FROM PAPER p
            INNER JOIN PAPER_AUTHOR pa
                ON p.paper_id = pa.paper_id
            WHERE p.paper_id = ?
            AND pa.participant_id = ?`,
            [paper_id, participant_id]
        );

        if (papers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Paper not found'
            });
        }

        return res.status(200).json({
            success: true,
            paper: papers[0]
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    createPaper,
    getMyPapers,
    getMyPaperById
};
