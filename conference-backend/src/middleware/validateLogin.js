
const validateLogin = (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Email and password are required'
        });
    }

    if (
        typeof email !== 'string' ||
        typeof password !== 'string'
    ) {
        return res.status(400).json({
            success: false,
            message: 'Invalid data types'
        });
    }

    if (!email.trim() || !password.trim()) {
        return res.status(400).json({
            success: false,
            message: 'Email and password cannot be empty'
        });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalizedEmail)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid email format'
        });
    }

    req.body.email = normalizedEmail;

    next();
};

module.exports = validateLogin;
