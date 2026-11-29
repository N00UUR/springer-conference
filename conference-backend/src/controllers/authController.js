const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Temporary response
        res.status(201).json({
            message: 'User registered successfully',
            user: {
                name,
                email
            }
        });

    } catch (error) {
        res.status(500).json({
            message: 'Server error'
        });
    }
};

module.exports = { register };