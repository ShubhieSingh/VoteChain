const Candidate = require('../models/Candidate');
const Election = require('../models/Election');
const { storeImage } = require('../services/mediaStorageService');

const createCandidate = async (req, res) => {
  try {
    const { name, party, slogan, manifesto, electionId } = req.body;

    console.log('[CandidateCreate] incoming request', {
      name: name || '',
      party: party || '',
      electionId: electionId || '',
      hasFiles: Boolean(req.files),
      fileFields: Object.keys(req.files || {}),
    });

    if (!name || !party || !electionId) {
      return res.status(400).json({ message: 'Name, party and electionId are required' });
    }

    let election = null;

    if (Election.db.base.Types.ObjectId.isValid(electionId)) {
      election = await Election.findById(electionId);
    }

    // Fallback support for clients that still send election title instead of id.
    if (!election) {
      election = await Election.findOne({ title: String(electionId).trim() });
    }

    if (!election) {
      return res.status(404).json({ message: 'Election not found' });
    }

    const files = req.files || {};
    const photoFile = files.photo?.[0] || null;
    const symbolFile = files.partySymbol?.[0] || null;

    console.log('[CandidateCreate] parsed files', {
      hasPhoto: Boolean(photoFile),
      photoMeta: photoFile
        ? {
            originalname: photoFile.originalname,
            mimetype: photoFile.mimetype,
            size: photoFile.size,
          }
        : null,
      hasPartySymbol: Boolean(symbolFile),
      partySymbolMeta: symbolFile
        ? {
            originalname: symbolFile.originalname,
            mimetype: symbolFile.mimetype,
            size: symbolFile.size,
          }
        : null,
    });

    const photoUrl = photoFile
      ? await storeImage({
          file: photoFile,
          folder: 'candidates',
        })
      : '';

    const partySymbolUrl = symbolFile
      ? await storeImage({
          file: symbolFile,
          folder: 'candidates',
        })
      : '';

    console.log('[CandidateCreate] media storage result', {
      photoStored: Boolean(photoUrl),
      partySymbolStored: Boolean(partySymbolUrl),
    });

    const latest = await Candidate.find({ chainCandidateId: { $type: 'number' } })
      .sort({ chainCandidateId: -1 })
      .limit(1)
      .select('chainCandidateId');

    const latestId = latest.length > 0 ? latest[0].chainCandidateId : -1;
    const nextChainCandidateId = latestId + 1;

    const candidate = await Candidate.create({
      name,
      party,
      election: election._id,
      chainCandidateId: nextChainCandidateId,
      slogan: slogan || '',
      manifesto: manifesto || '',
      photoUrl,
      partySymbolUrl,
    });

    const populatedCandidate = await candidate.populate('election', 'title isActive startsAt endsAt');

    console.log('[CandidateCreate] candidate created', {
      id: candidate._id,
      chainCandidateId: candidate.chainCandidateId,
      electionId: String(candidate.election),
    });

    res.status(201).json({ candidate: populatedCandidate });
  } catch (error) {
    console.error('[CandidateCreate] failed', {
      message: error.message,
      stack: error.stack,
    });
    res.status(500).json({ message: `Failed to create candidate: ${error.message}` });
  }
};

const getCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find()
      .populate('election', 'title isActive startsAt endsAt')
      .sort({ createdAt: -1 });
    res.status(200).json({ candidates });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch candidates' });
  }
};

const deleteCandidate = async (req, res) => {
  try {
    const { candidateId } = req.params;
    const candidate = await Candidate.findByIdAndDelete(candidateId);

    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    res.status(200).json({ message: 'Candidate deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete candidate' });
  }
};

const toggleCandidateStatus = async (req, res) => {
  try {
    const { candidateId } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ message: 'isActive must be boolean' });
    }

    const candidate = await Candidate.findById(candidateId);

    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    candidate.isActive = isActive;
    await candidate.save();

    res.status(200).json({ candidate });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update candidate status' });
  }
};

module.exports = {
  createCandidate,
  getCandidates,
  deleteCandidate,
  toggleCandidateStatus,
};
