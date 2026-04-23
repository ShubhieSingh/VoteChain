const { ethers } = require('ethers');

const deriveVoterAddress = (seed) => {
  const hash = ethers.keccak256(ethers.toUtf8Bytes(seed));
  const rawAddress = `0x${hash.slice(-40)}`;
  return ethers.getAddress(rawAddress);
};

const getOrCreateVoterAddress = async (user) => {
  if (user.walletAddress && ethers.isAddress(user.walletAddress)) {
    return user.walletAddress;
  }

  const salt = process.env.VOTER_ID_SALT || process.env.JWT_SECRET || 'votechain-default-salt';
  const voterAddress = deriveVoterAddress(`${user._id.toString()}:${salt}`);

  user.walletAddress = voterAddress;
  await user.save();

  return voterAddress;
};

const getElectionScopedVoterAddress = (userId, electionId) => {
  const salt = process.env.VOTER_ID_SALT || process.env.JWT_SECRET || 'votechain-default-salt';
  return deriveVoterAddress(`${userId.toString()}:${electionId.toString()}:${salt}`);
};

module.exports = {
  getOrCreateVoterAddress,
  getElectionScopedVoterAddress,
};
