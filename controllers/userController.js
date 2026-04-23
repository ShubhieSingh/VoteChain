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
    },
  });
};

const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;

    if (name && name.trim()) {
      req.user.name = name.trim();
    }

    if (req.file) {
      req.user.photoUrl = await storeImage({
        file: req.file,
        folder: 'users',
      });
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
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update profile' });
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
