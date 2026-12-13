
const db = require('../config/db');

// GET - Get all available registration fees
const getAvailableFees = async (req, res, next) => {
    try {
        const [fees] = await db.query(
            `SELECT
                ft.fee_code,
                ft.fee_name,
                ft.applies_to,
                fr.rate_id,
                fr.participant_group,
                fr.currency_code,
                fr.amount,
                fr.valid_from,
                fr.valid_to
            FROM FEE_TYPE ft
            INNER JOIN FEE_RATE fr
                ON ft.fee_code = fr.fee_code
            WHERE fr.valid_from <= CURDATE()
            AND (fr.valid_to IS NULL OR fr.valid_to >= CURDATE())
            ORDER BY ft.fee_code, fr.participant_group`
        );

        return res.status(200).json({
            success: true,
            count: fees.length,
            fees
        });
    } catch (error) {
        next(error);
    }
};


// POST - Create registration
const createRegistration = async (req, res, next) => {
    let connection;

    try {
        const participantId = req.user.participant_id;

        connection = await db.getConnection();
        await connection.beginTransaction();

        // 1. Get participant country
        const [participants] = await connection.query(
            `SELECT country
             FROM PARTICIPANT
             WHERE participant_id = ?`,
            [participantId]
        );

        if (participants.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: 'Participant not found'
            });
        }

        // 2. Determine participant group
        const country = participants[0].country.trim().toLowerCase();

        const participantGroup =
            country === 'egypt' ? 'EGYPTIAN' : 'INTERNATIONAL';

        // 3. Get current participation fee
        const [rates] = await connection.query(
            `SELECT rate_id, amount, currency_code
             FROM FEE_RATE
             WHERE fee_code = 'PARTICIPATION'
             AND participant_group = ?
             AND valid_from <= CURDATE()
             AND (valid_to IS NULL OR valid_to >= CURDATE())
             ORDER BY valid_from DESC
             LIMIT 1`,
            [participantGroup]
        );

        if (rates.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: 'No active participation fee found'
            });
        }

        const fee = rates[0];
        const currencyCode = fee.currency_code;

        // 4. Create registration
        const [registrationResult] = await connection.query(
            `INSERT INTO REGISTRATION
             (participant_id, participant_group, currency_code,
              total_amount, registration_status)
             VALUES (?, ?, ?, ?, 'PENDING')`,
            [
                participantId,
                participantGroup,
                currencyCode,
                fee.amount
            ]
        );

        const registrationId = registrationResult.insertId;

        // 5. Add participation fee item
        await connection.query(
            `INSERT INTO REGISTRATION_ITEM
             (registration_id, rate_id, fee_code, paper_id,
              unit_amount, currency_code, quantity)
             VALUES (?, ?, 'PARTICIPATION', NULL, ?, ?, 1)`,
            [
                registrationId,
                fee.rate_id,
                fee.amount,
                currencyCode
            ]
        );

        await connection.commit();

        return res.status(201).json({
            success: true,
            message: 'Registration created successfully',
            registration: {
                registration_id: registrationId,
                participant_id: participantId,
                participant_group: participantGroup,
                currency_code: currencyCode,
                total_amount: fee.amount,
                registration_status: 'PENDING'
            }
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'Participant already has a registration'
            });
        }

        next(error);

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


// GET - Get logged-in participant's registration
const getMyRegistration = async (req, res, next) => {
    try {
        const participantId = req.user.participant_id;

        const [registrations] = await db.query(
            `SELECT
                r.registration_id,
                r.participant_id,
                r.participant_group,
                r.currency_code,
                r.total_amount,
                r.registration_status,
                r.created_at,
                ri.item_id,
                ri.fee_code,
                ri.paper_id,
                ri.unit_amount,
                ri.quantity,
                ri.line_total
            FROM REGISTRATION r
            LEFT JOIN REGISTRATION_ITEM ri
                ON r.registration_id = ri.registration_id
            WHERE r.participant_id = ?
            ORDER BY ri.item_id`,
            [participantId]
        );

        if (registrations.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No registration found for this participant'
            });
        }

        return res.status(200).json({
            success: true,
            registration: {
                registration_id: registrations[0].registration_id,
                participant_id: registrations[0].participant_id,
                participant_group: registrations[0].participant_group,
                currency_code: registrations[0].currency_code,
                total_amount: registrations[0].total_amount,
                registration_status: registrations[0].registration_status,
                created_at: registrations[0].created_at,
                items: registrations
                    .filter(row => row.item_id !== null)
                    .map(row => ({
                        item_id: row.item_id,
                        fee_code: row.fee_code,
                        paper_id: row.paper_id,
                        unit_amount: row.unit_amount,
                        quantity: row.quantity,
                        line_total: row.line_total
                    }))
            }
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    getAvailableFees,
    createRegistration,
    getMyRegistration
};
