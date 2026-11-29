
const validateConference = (req, res, next) => {
    const { name, location, year, cmtSubmissionLink } = req.body;

    // Check required fields
    if (!name || !location || year === undefined || year === null || year === '') {
        return res.status(400).json({
            message: 'Name, location and year are required'
        });
    }

    // Check data types
    if (
        typeof name !== 'string' ||
        typeof location !== 'string'
    ) {
        return res.status(400).json({
            message: 'Name and location must be strings'
        });
    }

    // Check empty strings
    if (!name.trim() || !location.trim()) {
        return res.status(400).json({
            message: 'Name and location cannot be empty'
        });
    }

    // Check year
    const yearNumber = Number(year);

    if (
        !Number.isInteger(yearNumber) ||
        yearNumber < 2020 ||
        yearNumber > 2100
    ) {
        return res.status(400).json({
            message: 'Please provide a valid year'
        });
    }

    // Validate CMT link if provided
    if (
        cmtSubmissionLink !== undefined &&
        cmtSubmissionLink !== null &&
        cmtSubmissionLink !== ''
    ) {
        if (typeof cmtSubmissionLink !== 'string') {
            return res.status(400).json({
                message: 'CMT link must be a string'
            });
        }

        try {
            const url = new URL(cmtSubmissionLink);

            if (url.protocol !== 'https:') {
                return res.status(400).json({
                    message: 'CMT link must use HTTPS'
                });
            }
        } catch {
            return res.status(400).json({
                message: 'Please provide a valid CMT link'
            });
        }
    }

    next();
};

module.exports = validateConference;

