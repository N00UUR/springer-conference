
const validatePaper = (req, res, next) => {
    const { cmt_paper_id, paper_title, scientific_track_name } = req.body;

    if (!cmt_paper_id || !paper_title) {
        return res.status(400).json({
            success: false,
            message: 'CMT Paper ID and paper title are required'
        });
    }

    if (
        typeof cmt_paper_id !== 'string' ||
        typeof paper_title !== 'string'
    ) {
        return res.status(400).json({
            success: false,
            message: 'CMT Paper ID and paper title must be strings'
        });
    }

    if (
        scientific_track_name !== undefined &&
        scientific_track_name !== null &&
        typeof scientific_track_name !== 'string'
    ) {
        return res.status(400).json({
            success: false,
            message: 'Scientific track name must be a string'
        });
    }

    if (
        !cmt_paper_id.trim() ||
        !paper_title.trim()
    ) {
        return res.status(400).json({
            success: false,
            message: 'CMT Paper ID and paper title cannot be empty'
        });
    }

    if (cmt_paper_id.trim().length > 100) {
        return res.status(400).json({
            success: false,
            message: 'CMT Paper ID cannot exceed 100 characters'
        });
    }

    if (paper_title.trim().length > 500) {
        return res.status(400).json({
            success: false,
            message: 'Paper title cannot exceed 500 characters'
        });
    }

    if (
        scientific_track_name &&
        scientific_track_name.trim().length > 255
    ) {
        return res.status(400).json({
            success: false,
            message: 'Scientific track name cannot exceed 255 characters'
        });
    }

    next();
};

module.exports = validatePaper;
