const User = require('../models/User');
const crypto = require('crypto');
const Candidate = require('../models/Candidate');
const VoteTransaction = require('../models/VoteTransaction');
const { vote, getTransaction } = require('../services/blockchainService');
const { getElectionScopedVoterAddress } = require('../services/voterIdentityService');

const buildVoterRef = (userId) => {
  const salt = process.env.VOTER_ID_SALT || process.env.JWT_SECRET || 'votechain-default-salt';
  const hash = crypto.createHash('sha256').update(`${userId}:${salt}`).digest('hex');
  return `VTR-${hash.slice(0, 16)}`;
};

const castVote = async (req, res) => {
  const { candidateId } = req.body;

  if (candidateId === undefined || candidateId === null) {
    return res.status(400).json({ message: 'candidateId is required' });
  }

  const parsedCandidateId = Number(candidateId);

  if (!Number.isInteger(parsedCandidateId) || parsedCandidateId < 0) {
    return res.status(400).json({ message: 'candidateId must be a non-negative integer' });
  }

  const candidate = await Candidate.findOne({ chainCandidateId: parsedCandidateId }).populate('election');

  if (!candidate) {
    return res.status(404).json({ message: 'Candidate not found' });
  }

  if (!candidate.isActive) {
    return res.status(400).json({ message: 'Candidate is not active' });
  }

  if (!candidate.election || !candidate.election.isActive) {
    return res.status(400).json({ message: 'Election is not active' });
  }

  const now = Date.now();
  const startsAt = candidate.election.startsAt ? new Date(candidate.election.startsAt).getTime() : null;
  const endsAt = candidate.election.endsAt ? new Date(candidate.election.endsAt).getTime() : null;

  if (startsAt && now < startsAt) {
    return res.status(400).json({ message: 'Election has not started yet' });
  }

  if (endsAt && now > endsAt) {
    return res.status(400).json({ message: 'Election has ended' });
  }

  const dbUser = await User.findById(req.user._id);

  if (!dbUser) {
    return res.status(404).json({ message: 'User not found' });
  }

  const electionId = candidate.election._id;
  const voterAddress = getElectionScopedVoterAddress(dbUser._id, electionId);

  const user = await User.findOneAndUpdate(
    { _id: req.user._id, votedElections: { $ne: electionId } },
    {
      $addToSet: { votedElections: electionId },
      $set: { hasVoted: true },
    },
    { new: true }
  );

  if (!user) {
    return res.status(400).json({ message: 'You have already voted in this election' });
  }

  try {
    const txHash = await vote(parsedCandidateId, voterAddress);

    await VoteTransaction.create({
      txHash,
      voterRef: buildVoterRef(req.user._id),
      status: 'pending',
      election: electionId,
    });

    res.status(200).json({
      message: 'Vote submitted',
      txHash,
    });
  } catch (error) {
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { votedElections: electionId },
      $set: { hasVoted: dbUser.votedElections && dbUser.votedElections.length > 0 },
    });
    res.status(500).json({ message: 'Vote transaction failed' });
  }
};

const getTransactionStatus = async (req, res) => {
  try {
    const { hash } = req.params;

    if (!hash || !hash.startsWith('0x')) {
      return res.status(400).json({ message: 'Invalid transaction hash' });
    }

    const tx = await getTransaction(hash);

    if (!tx) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    await VoteTransaction.findOneAndUpdate(
      { txHash: hash },
      {
        status: tx.status,
        blockNumber: tx.blockNumber,
      }
    );

    res.status(200).json({ transaction: tx });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch transaction' });
  }
};

const getMyTransactions = async (req, res) => {
  try {
    const voterRef = buildVoterRef(req.user._id);

    const transactions = await VoteTransaction.find({ voterRef }).sort({ createdAt: -1 }).limit(200);

    const pendingTransactions = transactions.filter((tx) => tx.status === 'pending');

    await Promise.all(
      pendingTransactions.map(async (tx) => {
        const chainTx = await getTransaction(tx.txHash);
        if (chainTx) {
          tx.status = chainTx.status;
          tx.blockNumber = chainTx.blockNumber || null;
          await tx.save();
        }
      })
    );

    const refreshed = await VoteTransaction.find({ voterRef }).sort({ createdAt: -1 }).limit(200);

    res.status(200).json({ transactions: refreshed });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch your transactions' });
  }
};

module.exports = {
  castVote,
  getTransactionStatus,
  getMyTransactions,
};
