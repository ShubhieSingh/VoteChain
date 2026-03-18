import { useEffect, useMemo, useState } from 'react';
import CandidateCard from '../components/CandidateCard';
import { useAuth } from '../context/AuthContext';
import { castVoteRequest, getCandidatesRequest, getTransactionRequest } from '../services/voteService';

function CandidatesPage() {
  const { user, refreshProfile } = useAuth();

  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [voting, setVoting] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [txStatus, setTxStatus] = useState('');

  const voteDisabled = useMemo(() => {
    return Boolean(user?.hasVoted || voting);
  }, [user?.hasVoted, voting]);

  useEffect(() => {
    const loadCandidates = async () => {
      setLoading(true);
      setError('');

      try {
        const data = await getCandidatesRequest();
        const normalized = (data.candidates || []).map((candidate, index) => ({
          ...candidate,
          index,
        }));
        setCandidates(normalized);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadCandidates();
  }, []);

  useEffect(() => {
    if (!txHash) {
      return undefined;
    }

    const interval = setInterval(async () => {
      try {
        const data = await getTransactionRequest(txHash);
        const status = data.transaction?.status || 'pending';
        setTxStatus(status);

        if (status !== 'pending') {
          clearInterval(interval);
        }
      } catch {
        clearInterval(interval);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [txHash]);

  const handleVote = async (candidateId) => {
    setVoting(true);
    setError('');

    try {
      const data = await castVoteRequest(candidateId);
      setTxHash(data.txHash);
      setTxStatus('pending');
      await refreshProfile();
    } catch (err) {
      setError(err.message);
    } finally {
      setVoting(false);
    }
  };

  return (
    <section className="section-shell">
      <div className="section-header">
        <p className="eyebrow">Election Board</p>
        <h1>Cast your vote</h1>
        <p className="muted-copy">
          Each authenticated wallet can vote once. Your vote is submitted on-chain and the backend tracks user state.
        </p>
      </div>

      {user?.hasVoted ? <p className="status-pill">You have already voted.</p> : null}
      {!user?.walletAddress ? <p className="field-error">No wallet address on profile. Register with MetaMask wallet first.</p> : null}

      {txHash ? (
        <div className="tx-box">
          <p className="tx-title">Transaction Hash</p>
          <p className="tx-hash">{txHash}</p>
          <p className="tx-status">Status: {txStatus || 'pending'}</p>
        </div>
      ) : null}

      {error ? <p className="field-error">{error}</p> : null}

      {loading ? (
        <div className="state-screen">Loading candidates...</div>
      ) : (
        <div className="candidate-grid">
          {candidates.map((candidate) => (
            <CandidateCard
              key={candidate._id}
              candidate={candidate}
              onVote={handleVote}
              voteDisabled={voteDisabled || !user?.walletAddress}
              voting={voting}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default CandidatesPage;
