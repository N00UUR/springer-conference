
const db = require('../config/db');

// POST - Create a refund request
const createRefund = async (req, res, next) => {
    let connection;

    try {
        const participantId = req.user.participant_id;
        const { payment_id, refund_wallet_phone } = req.body;

        if (
            payment_id === undefined ||
            payment_id === null ||
            !/^[1-9]\d*$/.test(String(payment_id))
        ) {
            return res.status(400).json({
                success: false,
                message: 'A valid payment_id is required'
            });
        }

        if (
            refund_wallet_phone !== undefined &&
            refund_wallet_phone !== null &&
            refund_wallet_phone !== '' &&
            (typeof refund_wallet_phone !== 'string' ||
             !/^[0-9]{11}$/.test(refund_wallet_phone))
        ) {
            return res.status(400).json({
                success: false,
                message: 'Refund wallet phone must be an 11-digit number'
            });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        const [payments] = await connection.query(
            `SELECT
                p.payment_id,
                p.received_amount,
                p.payment_status,
                p.payment_method,
                r.participant_id
             FROM PAYMENT p
             INNER JOIN REGISTRATION r
                ON p.registration_id = r.registration_id
             WHERE p.payment_id = ?
             FOR UPDATE`,
            [Number(payment_id)]
        );

        if (
            payments.length === 0 ||
            Number(payments[0].participant_id) !== Number(participantId)
        ) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            });
        }

        const payment = payments[0];

        if (payment.payment_status !== 'SUCCESSFUL') {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: 'Only successful payments can be refunded'
            });
        }

        if (Number(payment.received_amount) <= 0) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: 'No refundable amount available'
            });
        }

        const [existingRefunds] = await connection.query(
            `SELECT refund_id
             FROM REFUND
             WHERE payment_id = ?
             LIMIT 1`,
            [Number(payment_id)]
        );

        if (existingRefunds.length > 0) {
            await connection.rollback();

            return res.status(409).json({
                success: false,
                message: 'A refund request already exists for this payment'
            });
        }

        const [result] = await connection.query(
            `INSERT INTO REFUND
             (payment_id, refund_amount, refund_status, refund_wallet_phone)
             VALUES (?, ?, 'REQUESTED', ?)`,
            [
                Number(payment_id),
                payment.received_amount,
                refund_wallet_phone || null
            ]
        );

        await connection.commit();

        return res.status(201).json({
            success: true,
            message: 'Refund request created successfully',
            refund: {
                refund_id: result.insertId,
                payment_id: Number(payment_id),
                refund_amount: payment.received_amount,
                refund_status: 'REQUESTED'
            }
        });

    } catch (error) {
        if (connection) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error('Refund rollback failed:', rollbackError.message);
            }
        }

        next(error);

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


// GET - Get logged-in participant's refunds
const getMyRefunds = async (req, res, next) => {
    try {
        const participantId = req.user.participant_id;

        const [refunds] = await db.query(
            `SELECT
                rf.refund_id,
                rf.payment_id,
                rf.refund_amount,
                rf.refund_status,
                rf.refund_wallet_phone,
                rf.requested_at,
                rf.processed_at
             FROM REFUND rf
             INNER JOIN PAYMENT p
                ON rf.payment_id = p.payment_id
             INNER JOIN REGISTRATION r
                ON p.registration_id = r.registration_id
             WHERE r.participant_id = ?
             ORDER BY rf.requested_at DESC`,
            [participantId]
        );

        return res.status(200).json({
            success: true,
            count: refunds.length,
            refunds
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    createRefund,
    getMyRefunds
};
