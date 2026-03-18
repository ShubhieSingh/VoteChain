function CandidateCard({ candidate, onVote, voteDisabled, voting }) {
  return (
    <article className="candidate-card">
      <p className="candidate-id">Candidate #{candidate.index}</p>
      <h3>{candidate.name}</h3>
      <p className="candidate-party">{candidate.party}</p>
      <button type="button" className="primary-btn" onClick={() => onVote(candidate.index)} disabled={voteDisabled || voting}>
        {voting ? 'Submitting Vote...' : 'Vote'}
      </button>
    </article>
  );
}

export default CandidateCard;
