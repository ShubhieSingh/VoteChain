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
  const [localLockedElectionIds, setLocalLockedElectionIds] = useState([]);

  const resolveImage = (assetUrl) => {
    if (!assetUrl) {
      return '';
    }

    if (assetUrl.startsWith('http://') || assetUrl.startsWith('https://')) {
      return assetUrl;
    }

    const base = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    return `${base}${assetUrl}`;
  };

  const votedElectionIds = useMemo(() => {
    return new Set((user?.votedElections || []).map((id) => String(id)));
  }, [user?.votedElections]);

  const lockedElectionIds = useMemo(() => {
    return new Set([...votedElectionIds, ...localLockedElectionIds]);
  }, [votedElectionIds, localLockedElectionIds]);

  const showPendingState = Boolean(txHash && txStatus === 'pending');

  useEffect(() => {
    const loadCandidates = async () => {
      setLoading(true);
      setError('');

      try {
        await refreshProfile();
        const data = await getCandidatesRequest();
        const now = Date.now();
        const normalized = (data.candidates || []).filter((candidate) => {
          const election = candidate.election;
          if (!candidate.isActive || !election || !election.isActive) {
            return false;
          }

          const startsAt = election.startsAt ? new Date(election.startsAt).getTime() : null;
          const endsAt = election.endsAt ? new Date(election.endsAt).getTime() : null;

          if (startsAt && now < startsAt) {
            return false;
          }

          if (endsAt && now > endsAt) {
            return false;
          }

          return true;
        });
        setCandidates(normalized);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadCandidates();
    // refreshProfile is memoized in AuthContext, safe to exclude from deps
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

    const selectedCandidate = candidates.find((candidate) => candidate.chainCandidateId === candidateId);
    const selectedElectionId = selectedCandidate?.election?._id ? String(selectedCandidate.election._id) : '';

    try {
      const data = await castVoteRequest(candidateId);
      setTxHash(data.txHash);
      setTxStatus('pending');

      if (selectedElectionId) {
        setLocalLockedElectionIds((prev) => (prev.includes(selectedElectionId) ? prev : [...prev, selectedElectionId]));
      }

      await refreshProfile();
    } catch (err) {
      if (selectedElectionId && /already voted/i.test(err.message || '')) {
        setLocalLockedElectionIds((prev) => (prev.includes(selectedElectionId) ? prev : [...prev, selectedElectionId]));
      }
      setError(err.message);
    } finally {
      setVoting(false);
    }
  };

  const groupedElections = useMemo(() => {
    const map = new Map();

    candidates.forEach((candidate) => {
      const election = candidate.election;
      if (!election) {
        return;
      }

      if (!map.has(election._id)) {
        map.set(election._id, {
          election,
          candidates: [],
        });
      }

      map.get(election._id).candidates.push(candidate);
    });

    return Array.from(map.values());
  }, [candidates]);

  return (
    <section className="section-shell">
      <div className="section-header">
        <p className="eyebrow">Election Board</p>
        <h1>Cast your vote</h1>
        <p className="muted-copy">Select an active election and vote for one listed candidate.</p>
      </div>

      {showPendingState ? <p className="status-pill">Vote submitted. Waiting for blockchain confirmation.</p> : null}
      {!showPendingState && votedElectionIds.size > 0 ? (
        <p className="status-pill">You can vote once in each election. Completed elections are locked for your account.</p>
      ) : null}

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
      ) : groupedElections.length === 0 ? (
        <div className="state-screen">No active election candidates available right now.</div>
      ) : (
        <div className="election-stack">
          {groupedElections.map(({ election, candidates: electionCandidates }) => (
            <section
              key={election._id}
              className={`election-panel ${lockedElectionIds.has(String(election._id)) ? 'election-panel-locked' : ''}`}
            >
              <div className="election-panel-head">
                <h2>{election.title}</h2>
                <p className="muted-copy">{election.description || 'No description provided'}</p>
                {lockedElectionIds.has(String(election._id)) ? (
                  <p className="status-pill voted-pill">Voted in this election</p>
                ) : null}
              </div>

              <div className="candidate-grid">
                {electionCandidates.map((candidate) => (
                  <CandidateCard
                    key={candidate._id}
                    candidate={candidate}
                    onVote={handleVote}
                    voteDisabled={voting || lockedElectionIds.has(String(candidate.election?._id))}
                    voting={voting}
                    electionLocked={lockedElectionIds.has(String(candidate.election?._id))}
                    resolveImage={resolveImage}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </section>
  );
}

export default CandidatesPage;
