
const verifyAdmin = (req, res, next) => {
    const adminEmail = (process.env.ADMIN_EMAIL || '')
        .trim()
        .toLowerCase();

    const userEmail = (req.user?.email || '')
        .trim()
        .toLowerCase();

    if (!adminEmail) {
        return res.status(500).json({
            success: false,
            message: 'Admin access is not configured'
        });
    }

    if (!userEmail || userEmail !== adminEmail) {
        return res.status(403).json({
            success: false,
            message: 'Access denied. Admin privileges required'
        });
    }

    next();
};

module.exports = verifyAdmin;
