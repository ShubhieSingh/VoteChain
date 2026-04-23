const Election = require('../models/Election');

const createElection = async (req, res) => {
  try {
    const { title, description, startsAt, endsAt } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Election title is required' });
    }

    const parsedStartsAt = startsAt ? new Date(startsAt) : null;
    const parsedEndsAt = endsAt ? new Date(endsAt) : null;

    if (parsedStartsAt && Number.isNaN(parsedStartsAt.getTime())) {
      return res.status(400).json({ message: 'Invalid startsAt value' });
    }

    if (parsedEndsAt && Number.isNaN(parsedEndsAt.getTime())) {
      return res.status(400).json({ message: 'Invalid endsAt value' });
    }

    if (parsedStartsAt && parsedEndsAt && parsedStartsAt > parsedEndsAt) {
      return res.status(400).json({ message: 'startsAt must be before endsAt' });
    }

    const election = await Election.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      startsAt: parsedStartsAt,
      endsAt: parsedEndsAt,
    });

    res.status(201).json({ election });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create election' });
  }
};

const getElections = async (req, res) => {
  try {
    const elections = await Election.find().sort({ createdAt: -1 });
    res.status(200).json({ elections });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch elections' });
  }
};

const updateElectionStatus = async (req, res) => {
  try {
    const { electionId } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ message: 'isActive must be boolean' });
    }

    const election = await Election.findById(electionId);

    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }

    election.isActive = isActive;
    await election.save();

    res.status(200).json({ election });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update election status' });
  }
};

module.exports = {
  createElection,
  getElections,
  updateElectionStatus,
};
