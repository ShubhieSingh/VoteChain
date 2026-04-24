function CandidateCard({ candidate, onVote, voteDisabled, voting, electionLocked, resolveImage }) {
  return (
    <article className={`candidate-card ${electionLocked ? 'candidate-card-locked' : ''}`}>
      <p className="candidate-id">Candidate #{candidate.chainCandidateId}</p>
      <div className="candidate-media-row">
        {candidate.photoUrl ? <img className="candidate-photo" src={resolveImage(candidate.photoUrl)} alt={candidate.name} /> : null}
        {candidate.partySymbolUrl ? (
          <img className="candidate-symbol" src={resolveImage(candidate.partySymbolUrl)} alt={`${candidate.party} symbol`} />
        ) : null}
      </div>
      <h3>{candidate.name}</h3>
      <p className="candidate-party">{candidate.party}</p>
      <p className="candidate-party">Election: {candidate.election?.title || 'General'}</p>
      <button
        type="button"
        className="primary-btn"
        onClick={() => onVote(candidate.chainCandidateId)}
        disabled={voteDisabled || voting || !candidate.isActive}
      >
        {electionLocked ? 'Voted' : voting ? 'Submitting Vote...' : 'Vote'}
      </button>
    </article>
  );
}

export default CandidateCard;
