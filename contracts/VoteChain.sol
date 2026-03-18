// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract VoteChain {
    struct Candidate {
        string name;
        bool exists;
    }

    address public owner;
    uint256 public candidateCount;

    mapping(uint256 => Candidate) public candidates;
    mapping(uint256 => uint256) public votes;
    mapping(address => bool) public hasVoted;

    event VoteCast(address indexed voter, uint256 indexed candidateId);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    constructor(string[] memory candidateNames) {
        owner = msg.sender;

        for (uint256 i = 0; i < candidateNames.length; i++) {
            candidates[i] = Candidate({ name: candidateNames[i], exists: true });
        }

        candidateCount = candidateNames.length;
    }

    function vote(uint256 candidateId) external {
        _castVote(candidateId, msg.sender);
    }

    function vote(uint256 candidateId, address voterAddress) external onlyOwner {
        _castVote(candidateId, voterAddress);
    }

    function _castVote(uint256 candidateId, address voterAddress) internal {
        require(candidates[candidateId].exists, "Invalid candidate");
        require(!hasVoted[voterAddress], "Already voted");

        hasVoted[voterAddress] = true;
        votes[candidateId] += 1;

        emit VoteCast(voterAddress, candidateId);
    }

    function getCandidate(uint256 candidateId) external view returns (string memory name, uint256 voteCount) {
        require(candidates[candidateId].exists, "Invalid candidate");
        return (candidates[candidateId].name, votes[candidateId]);
    }
}
