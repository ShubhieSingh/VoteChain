const Candidate = require('../models/Candidate');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const VoteTransaction = require('../models/VoteTransaction');
const Election = require('../models/Election');
const { getTransaction } = require('../services/blockchainService');
const { getOrCreateVoterAddress } = require('../services/voterIdentityService');

const getOverview = async (req, res) => {
  try {
    const [totalUsers, totalVoters, totalAdmins, totalCandidates, totalElections, activeElections, totalVoted, totalTransactions, pendingTransactions] =
      await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'voter' }),
      User.countDocuments({ role: 'admin' }),
      Candidate.countDocuments(),
      Election.countDocuments(),
      Election.countDocuments({ isActive: true }),
      User.countDocuments({ hasVoted: true }),
      VoteTransaction.countDocuments(),
      VoteTransaction.countDocuments({ status: 'pending' }),
      ]);

    const votingProgress = totalUsers > 0 ? Number(((totalVoted / totalUsers) * 100).toFixed(2)) : 0;

    res.status(200).json({
      overview: {
        totalUsers,
        totalVoters,
        totalAdmins,
        totalCandidates,
        totalElections,
        activeElections,
        totalVoted,
        votingProgress,
        totalTransactions,
        pendingTransactions,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch admin overview' });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .populate('votedElections', 'title isActive')
      .sort({ createdAt: -1 });
    res.status(200).json({ users });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users' });
  }
};

const createUser = async (req, res) => {
  try {
    const { name, email, password, role, walletAddress } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const normalizedEmail = email.toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: role === 'admin' ? 'admin' : 'voter',
      walletAddress: walletAddress || '',
    });

    const voterAddress = await getOrCreateVoterAddress(user);

    res.status(201).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        hasVoted: user.hasVoted,
        votedElections: user.votedElections || [],
        walletAddress: voterAddress,
        photoUrl: user.photoUrl || '',
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create user' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    if (String(req.user._id) === userId) {
      return res.status(400).json({ message: 'You cannot delete your own account' });
    }

    const user = await User.findByIdAndDelete(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete user' });
  }
};

const updateUserProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    const { name, email, walletAddress } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (email && email.toLowerCase() !== user.email) {
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing && String(existing._id) !== String(user._id)) {
        return res.status(400).json({ message: 'Email already in use' });
      }
      user.email = email.toLowerCase();
    }

    if (name) {
      user.name = name;
    }

    if (walletAddress !== undefined) {
      user.walletAddress = walletAddress;
    }

    await user.save();

    const voterAddress = await getOrCreateVoterAddress(user);

    res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        hasVoted: user.hasVoted,
        votedElections: user.votedElections || [],
        walletAddress: voterAddress,
        photoUrl: user.photoUrl || '',
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update user profile' });
  }
};

const getTransactions = async (req, res) => {
  try {
    const transactions = await VoteTransaction.find().sort({ createdAt: -1 }).limit(200);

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

    const refreshed = await VoteTransaction.find().sort({ createdAt: -1 }).limit(200);

    res.status(200).json({ transactions: refreshed });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch transactions' });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!['admin', 'voter'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.role = role;
    await user.save();

    res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        hasVoted: user.hasVoted,
        votedElections: user.votedElections || [],
        walletAddress: user.walletAddress,
        photoUrl: user.photoUrl || '',
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update user role' });
  }
};

const updateVoteStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { hasVoted } = req.body;

    if (typeof hasVoted !== 'boolean') {
      return res.status(400).json({ message: 'hasVoted must be boolean' });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.hasVoted = hasVoted;
    await user.save();

    res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        hasVoted: user.hasVoted,
        votedElections: user.votedElections || [],
        walletAddress: user.walletAddress,
        photoUrl: user.photoUrl || '',
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update vote status' });
  }
};

module.exports = {
  getOverview,
  getUsers,
  createUser,
  deleteUser,
  updateUserProfile,
  updateUserRole,
  updateVoteStatus,
  getTransactions,
};
