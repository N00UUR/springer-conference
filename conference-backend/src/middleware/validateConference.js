
const validateConference = (req, res, next) => {
    if (!req.body || typeof req.body !== 'object') {
        return res.status(400).json({
            success: false,
            message: 'Request body is required'
        });
    }

    const { name, location, year, cmtSubmissionLink } = req.body;

    if (
        !name ||
        !location ||
        year === undefined ||
        year === null ||
        year === ''
    ) {
        return res.status(400).json({
            success: false,
            message: 'Name, location and year are required'
        });
    }

    if (
        typeof name !== 'string' ||
        typeof location !== 'string'
    ) {
        return res.status(400).json({
            success: false,
            message: 'Name and location must be strings'
        });
    }

    const trimmedName = name.trim();
    const trimmedLocation = location.trim();

    if (!trimmedName || !trimmedLocation) {
        return res.status(400).json({
            success: false,
            message: 'Name and location cannot be empty'
        });
    }

    const yearNumber = Number(year);

    if (
        !Number.isInteger(yearNumber) ||
        yearNumber < 2020 ||
        yearNumber > 2100
    ) {
        return res.status(400).json({
            success: false,
            message: 'Please provide a valid year'
        });
    }

    let normalizedCmtLink = null;

    if (
        cmtSubmissionLink !== undefined &&
        cmtSubmissionLink !== null &&
        cmtSubmissionLink !== ''
    ) {
        if (typeof cmtSubmissionLink !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'CMT link must be a string'
            });
        }

        normalizedCmtLink = cmtSubmissionLink.trim();

        try {
            const url = new URL(normalizedCmtLink);

            if (
                url.protocol !== 'https:' ||
                url.hostname !== 'cmt3.research.microsoft.com' ||
                url.username ||
                url.password
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Only official Microsoft CMT links are allowed'
                });
            }
        } catch {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid CMT link'
            });
        }
    }

    req.body.name = trimmedName;
    req.body.location = trimmedLocation;
    req.body.year = yearNumber;
    req.body.cmtSubmissionLink = normalizedCmtLink;

    next();
};

module.exports = validateConference;
