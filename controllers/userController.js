const getProfile = async (req, res) => {
  res.status(200).json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      hasVoted: req.user.hasVoted,
      walletAddress: req.user.walletAddress,
    },
  });
};

module.exports = {
  getProfile,
};
