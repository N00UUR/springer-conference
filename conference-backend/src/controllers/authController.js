
const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// REGISTER
const register = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            phone,
            country,
            university,
            nationality
        } = req.body;

        // Validate required fields
        if (
            typeof phone !== 'string' ||
            !phone.trim() ||
            typeof country !== 'string' ||
            !country.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Phone and country are required'
            });
        }

        // Validate optional fields
        if (
            (university != null && typeof university !== 'string') ||
            (nationality != null && typeof nationality !== 'string')
        ) {
            return res.status(400).json({
                success: false,
                message: 'University and nationality must be strings'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const normalizedName = name.trim();
        const adminEmail = (process.env.ADMIN_EMAIL || '')
            .trim()
            .toLowerCase();

        // Prevent public registration using admin email
        if (normalizedEmail === adminEmail) {
            return res.status(403).json({
                success: false,
                message: 'This email is reserved for the administrator'
            });
        }

        // Check if email already exists
        const [existingUser] = await db.query(
            'SELECT participant_id FROM PARTICIPANT WHERE email = ?',
            [normalizedEmail]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered'
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 12);

        // Insert new participant
        const [result] = await db.query(
            `INSERT INTO PARTICIPANT
            (full_name, email, password_hash, phone, country, university, nationality)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                normalizedName,
                normalizedEmail,
                passwordHash,
                phone.trim(),
                country.trim(),
                university?.trim() || null,
                nationality?.trim() || null
            ]
        );

        return res.status(201).json({
            success: true,
            message: 'User registered successfully',
            user: {
                participant_id: result.insertId,
                name: normalizedName,
                email: normalizedEmail
            }
        });

    } catch (error) {
        console.error('Register error:', error);

        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'Email is already registered'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// LOGIN
const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const normalizedEmail = email.trim().toLowerCase();

        // Find user by email
        const [users] = await db.query(
            `SELECT participant_id, full_name, email, password_hash
             FROM PARTICIPANT
             WHERE email = ?`,
            [normalizedEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const user = users[0];

        // Compare password with stored hash
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not configured');
        }

        // Generate JWT
        const token = jwt.sign(
            {
                participant_id: user.participant_id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '1d'
            }
        );

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                participant_id: user.participant_id,
                name: user.full_name,
                email: user.email
            }
        });

    } catch (error) {
        console.error('Login error:', error);

        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

module.exports = { register, login };
