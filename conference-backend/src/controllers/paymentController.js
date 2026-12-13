
const db = require('../config/db');

// POST - Create a payment request
const createPayment = async (req, res, next) => {
    let connection;

    try {
        const participantId = req.user.participant_id;
        const { payment_method, wallet_phone } = req.body;

        const allowedMethods = ['FAWRY', 'VODAFONE_CASH', 'CARD'];

        if (!allowedMethods.includes(payment_method)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment method'
            });
        }

        if (
            payment_method === 'VODAFONE_CASH' &&
            (!wallet_phone || !/^[0-9]{11}$/.test(wallet_phone))
        ) {
            return res.status(400).json({
                success: false,
                message: 'A valid 11-digit wallet phone is required'
            });
        }

        connection = await db.getConnection();
        await connection.beginTransaction();

        // Get the participant's registration
        const [registrations] = await connection.query(
            `SELECT registration_id, total_amount, currency_code,
                    registration_status
             FROM REGISTRATION
             WHERE participant_id = ?
             FOR UPDATE`,
            [participantId]
        );

        if (registrations.length === 0) {
            await connection.rollback();

            return res.status(404).json({
                success: false,
                message: 'No registration found'
            });
        }

        const registration = registrations[0];

        if (
            registration.registration_status === 'PAID' ||
            registration.registration_status === 'CANCELLED'
        ) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: 'This registration cannot receive a new payment'
            });
        }

        // Calculate the remaining amount
        const [payments] = await connection.query(
            `SELECT
                COALESCE(SUM(
                    CASE
                        WHEN payment_status = 'SUCCESSFUL'
                        THEN received_amount
                        ELSE 0
                    END
                ), 0) AS paid_amount
             FROM PAYMENT
             WHERE registration_id = ?`,
            [registration.registration_id]
        );

        const remainingAmount =
            Number(registration.total_amount) -
            Number(payments[0].paid_amount);

        if (remainingAmount <= 0) {
            await connection.rollback();

            return res.status(400).json({
                success: false,
                message: 'Registration has no remaining amount'
            });
        }

        // Create a pending payment request
        const [result] = await connection.query(
            `INSERT INTO PAYMENT
             (registration_id, payment_method, payment_status,
              requested_amount, received_amount, currency_code,
              wallet_phone)
             VALUES (?, ?, 'PENDING', ?, 0, ?, ?)`,
            [
                registration.registration_id,
                payment_method,
                remainingAmount,
                registration.currency_code,
                payment_method === 'VODAFONE_CASH'
                    ? wallet_phone
                    : null
            ]
        );

        await connection.commit();

        res.status(201).json({
            success: true,
            message: 'Payment request created successfully',
            payment: {
                payment_id: result.insertId,
                registration_id: registration.registration_id,
                payment_method,
                payment_status: 'PENDING',
                requested_amount: remainingAmount,
                currency_code: registration.currency_code
            }
        });

    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        next(error);

    } finally {
        if (connection) {
            connection.release();
        }
    }
};


// GET - Get logged-in participant's payments
const getMyPayments = async (req, res, next) => {
    try {
        const participantId = req.user.participant_id;

        const [payments] = await db.query(
            `SELECT
                p.payment_id,
                p.registration_id,
                p.payment_method,
                p.payment_status,
                p.requested_amount,
                p.received_amount,
                p.currency_code,
                p.reference_code,
                p.created_at,
                p.paid_at,
                p.expires_at
             FROM PAYMENT p
             INNER JOIN REGISTRATION r
                ON p.registration_id = r.registration_id
             WHERE r.participant_id = ?
             ORDER BY p.created_at DESC`,
            [participantId]
        );

        res.status(200).json({
            success: true,
            count: payments.length,
            payments
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    createPayment,
    getMyPayments
};
