const { getOrCreateVoterAddress } = require('../services/voterIdentityService');
const { storeImage } = require('../services/mediaStorageService');

const getProfile = async (req, res) => {
  const walletAddress = await getOrCreateVoterAddress(req.user);

  res.status(200).json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      walletAddress,
      photoUrl: req.user.photoUrl || '',
      votedElections: req.user.votedElections || [],
    },
  });
};

const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;

    console.log('[UserProfile] update request received', {
      hasName: Boolean(name && name.trim()),
      hasFile: Boolean(req.file),
      fileMeta: req.file
        ? {
            originalname: req.file.originalname,
            mimetype: req.file.mimetype,
            size: req.file.size,
          }
        : null,
    });

    if (name && name.trim()) {
      req.user.name = name.trim();
    }

    if (req.file) {
      req.user.photoUrl = await storeImage({
        file: req.file,
        folder: 'users',
      });
      console.log('[UserProfile] photo upload stored', { stored: Boolean(req.user.photoUrl) });
    }

    await req.user.save();

    const walletAddress = await getOrCreateVoterAddress(req.user);

    res.status(200).json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        walletAddress,
        photoUrl: req.user.photoUrl || '',
        votedElections: req.user.votedElections || [],
      },
    });
  } catch (error) {
    console.error('[UserProfile] update failed', {
      message: error.message,
      stack: error.stack,
    });
    res.status(500).json({ message: `Failed to update profile: ${error.message}` });
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
