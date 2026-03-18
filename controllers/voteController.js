const User = require('../models/User');
const { vote, getTransaction } = require('../services/blockchainService');

const castVote = async (req, res) => {
  const { candidateId } = req.body;

  if (candidateId === undefined || candidateId === null) {
    return res.status(400).json({ message: 'candidateId is required' });
  }

  const parsedCandidateId = Number(candidateId);

  if (!Number.isInteger(parsedCandidateId) || parsedCandidateId < 0) {
    return res.status(400).json({ message: 'candidateId must be a non-negative integer' });
  }

  if (!req.user.walletAddress) {
    return res.status(400).json({ message: 'walletAddress is required to vote' });
  }

  const user = await User.findOneAndUpdate(
    { _id: req.user._id, hasVoted: false },
    { hasVoted: true },
    { new: true }
  );

  if (!user) {
    return res.status(400).json({ message: 'You have already voted' });
  }

  try {
    const txHash = await vote(parsedCandidateId, req.user.walletAddress);

    res.status(200).json({
      message: 'Vote submitted',
      txHash,
    });
  } catch (error) {
    await User.findByIdAndUpdate(req.user._id, { hasVoted: false });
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

    res.status(200).json({ transaction: tx });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch transaction' });
  }
};

module.exports = {
  castVote,
  getTransactionStatus,
};
