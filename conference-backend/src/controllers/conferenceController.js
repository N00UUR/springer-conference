
const conferences = [
    {
        id: 1,
        name: 'International Conference on AI',
        location: 'Alexandria',
        year: 2027,
        cmtSubmissionLink: null
    },
    {
        id: 2,
        name: 'Computer Science Conference',
        location: 'Cairo',
        year: 2027,
        cmtSubmissionLink: null
    }
];

// GET all conferences
const getAllConferences = (req, res) => {
    res.json(conferences);
};

// GET conference by ID
const getConferenceById = (req, res) => {
    const id = Number(req.params.id);

    const conference = conferences.find(c => c.id === id);

    if (!conference) {
        return res.status(404).json({
            message: 'Conference not found'
        });
    }

    res.json(conference);
};

// POST - Create conference
const createConference = (req, res) => {
    const { name, location, year, cmtSubmissionLink } = req.body;

    const newConference = {
        id: conferences.length
            ? Math.max(...conferences.map(c => c.id)) + 1
            : 1,
        name: name.trim(),
        location: location.trim(),
        year: Number(year),
        cmtSubmissionLink: cmtSubmissionLink || null
    };

    conferences.push(newConference);

    res.status(201).json({
        message: 'Conference created successfully',
        conference: newConference
    });
};

// PUT - Update conference
const updateConference = (req, res) => {
    const id = Number(req.params.id);

    const conference = conferences.find(c => c.id === id);

    if (!conference) {
        return res.status(404).json({
            message: 'Conference not found'
        });
    }

    const { name, location, year, cmtSubmissionLink } = req.body;

    conference.name = name.trim();
    conference.location = location.trim();
    conference.year = Number(year);

    if (cmtSubmissionLink !== undefined) {
        conference.cmtSubmissionLink = cmtSubmissionLink || null;
    }

    res.json({
        message: 'Conference updated successfully',
        conference
    });
};

// DELETE - Delete conference
const deleteConference = (req, res) => {
    const id = Number(req.params.id);

    const index = conferences.findIndex(c => c.id === id);

    if (index === -1) {
        return res.status(404).json({
            message: 'Conference not found'
        });
    }

    conferences.splice(index, 1);

    res.json({
        message: 'Conference deleted successfully'
    });
};

module.exports = {
    getAllConferences,
    getConferenceById,
    createConference,
    updateConference,
    deleteConference
};

