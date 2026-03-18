const Candidate = require('../models/Candidate');

const createCandidate = async (req, res) => {
  try {
    const { name, party } = req.body;

    if (!name || !party) {
      return res.status(400).json({ message: 'Name and party are required' });
    }

    const candidate = await Candidate.create({ name, party });

    res.status(201).json({ candidate });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create candidate' });
  }
};

const getCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find().sort({ createdAt: -1 });
    res.status(200).json({ candidates });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch candidates' });
  }
};

module.exports = {
  createCandidate,
  getCandidates,
};
