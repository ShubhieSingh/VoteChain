const { ethers } = require('ethers');

const voteAbi = [
  'function vote(uint256 candidateId, address voterAddress) external',
];

const getProvider = () => {
  if (!process.env.RPC_URL) {
    throw new Error('RPC_URL is not configured');
  }

  return new ethers.JsonRpcProvider(process.env.RPC_URL);
};

const getContract = () => {
  if (!process.env.CONTRACT_ADDRESS || !process.env.PRIVATE_KEY) {
    throw new Error('Blockchain credentials are not configured');
  }

  const provider = getProvider();
  const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

  return new ethers.Contract(process.env.CONTRACT_ADDRESS, voteAbi, wallet);
};

const vote = async (candidateId, voterAddress) => {
  if (!ethers.isAddress(voterAddress)) {
    throw new Error('Invalid voter address');
  }

  const contract = getContract();
  const tx = await contract.vote(candidateId, voterAddress);
  await tx.wait();
  return tx.hash;
};

const getTransaction = async (hash) => {
  const provider = getProvider();
  const tx = await provider.getTransaction(hash);
  const receipt = await provider.getTransactionReceipt(hash);

  if (!tx) {
    return null;
  }

  return {
    hash: tx.hash,
    from: tx.from,
    to: tx.to,
    blockNumber: tx.blockNumber,
    confirmations: receipt ? receipt.confirmations : 0,
    status: receipt ? (receipt.status === 1 ? 'success' : 'failed') : 'pending',
  };
};

module.exports = {
  vote,
  getTransaction,
};
