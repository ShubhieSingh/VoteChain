const hre = require('hardhat');

async function main() {
  const rawNames = process.env.CANDIDATE_NAMES || 'Candidate A,Candidate B';
  const candidateNames = rawNames
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);

  const voteChain = await hre.ethers.deployContract('VoteChain', [candidateNames]);
  await voteChain.waitForDeployment();

  const address = await voteChain.getAddress();

  console.log('VoteChain deployed to:', address);
  console.log('Candidates:', candidateNames);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
