import { useEffect, useState } from 'react';
import {
  createCandidateRequest,
  deleteCandidateRequest,
  getCandidatesRequest,
  getElectionsRequest,
  updateCandidateStatusRequest,
} from '../services/voteService';

function AdminCandidatesPage() {
  const [candidates, setCandidates] = useState([]);
  const [elections, setElections] = useState([]);
  const [form, setForm] = useState({
    name: '',
    party: '',
    electionId: '',
    slogan: '',
    manifesto: '',
    photo: null,
    partySymbol: null,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [candidatesData, electionsData] = await Promise.all([getCandidatesRequest(), getElectionsRequest()]);
      setCandidates(candidatesData.candidates || []);
      setElections(electionsData.elections || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (event) => {
    const { name, files } = event.target;
    const file = files?.[0] || null;
    setForm((prev) => ({ ...prev, [name]: file }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      await createCandidateRequest({
        name: form.name.trim(),
        party: form.party.trim(),
        electionId: form.electionId,
        slogan: form.slogan.trim(),
        manifesto: form.manifesto.trim(),
        photo: form.photo,
        partySymbol: form.partySymbol,
      });
      setForm({ name: '', party: '', electionId: '', slogan: '', manifesto: '', photo: null, partySymbol: null });
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (candidateId) => {
    try {
      await deleteCandidateRequest(candidateId);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusToggle = async (candidateId, isActive) => {
    try {
      await updateCandidateStatusRequest(candidateId, !isActive);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const resolveImage = (photoUrl) => {
    if (!photoUrl) {
      return '';
    }

    if (photoUrl.startsWith('http://') || photoUrl.startsWith('https://')) {
      return photoUrl;
    }

    const base = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    return `${base}${photoUrl}`;
  };

  return (
    <section className="section-shell">
      <div className="section-header">
        <p className="eyebrow">Admin</p>
        <h1>Candidate Management</h1>
      </div>

      <div className="admin-grid">
        <article className="admin-panel">
          <h2>Add Candidate</h2>
          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="name">Candidate Name</label>
            <input id="name" name="name" value={form.name} onChange={handleChange} required />

            <label htmlFor="party">Party</label>
            <input id="party" name="party" value={form.party} onChange={handleChange} required />

            <label htmlFor="electionId">Election</label>
            <select id="electionId" name="electionId" value={form.electionId} onChange={handleChange} required>
              <option value="">Select election</option>
              {elections.map((election) => (
                <option key={election._id} value={election._id}>
                  {election.title}
                </option>
              ))}
            </select>

            <label htmlFor="slogan">Slogan</label>
            <input id="slogan" name="slogan" value={form.slogan} onChange={handleChange} />

            <label htmlFor="manifesto">Manifesto</label>
            <textarea id="manifesto" name="manifesto" value={form.manifesto} onChange={handleChange} rows={4} />

            <label htmlFor="photo">Photo Upload</label>
            <input id="photo" name="photo" type="file" accept="image/*" onChange={handleFileChange} />

            <label htmlFor="partySymbol">Party Symbol Upload</label>
            <input id="partySymbol" name="partySymbol" type="file" accept="image/*" onChange={handleFileChange} />

            <button type="submit" className="primary-btn" disabled={saving}>
              {saving ? 'Saving...' : 'Create Candidate'}
            </button>
          </form>
          {error ? <p className="field-error">{error}</p> : null}
        </article>

        <article className="admin-panel">
          <h2>Candidate Registry</h2>
          {loading ? (
            <div className="state-screen">Loading candidate list...</div>
          ) : candidates.length === 0 ? (
            <div className="state-screen">No candidates created yet.</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Photo</th>
                    <th>Name</th>
                    <th>Election</th>
                    <th>Party</th>
                    <th>Symbol</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {candidates.map((candidate, index) => (
                    <tr key={candidate._id}>
                      <td>{index + 1}</td>
                      <td>
                        {candidate.photoUrl ? (
                          <img className="candidate-thumb" src={resolveImage(candidate.photoUrl)} alt={candidate.name} />
                        ) : (
                          <span className="muted-copy">No photo</span>
                        )}
                      </td>
                      <td>{candidate.name}</td>
                      <td>{candidate.election?.title || 'Unassigned'}</td>
                      <td>{candidate.party}</td>
                      <td>
                        {candidate.partySymbolUrl ? (
                          <img className="candidate-thumb" src={resolveImage(candidate.partySymbolUrl)} alt={`${candidate.party} symbol`} />
                        ) : (
                          <span className="muted-copy">No symbol</span>
                        )}
                      </td>
                      <td>{candidate.isActive ? 'Active' : 'Inactive'}</td>
                      <td>
                        <div className="admin-action-wrap">
                          <button
                            type="button"
                            className="secondary-btn admin-mini-btn"
                            onClick={() => handleStatusToggle(candidate._id, candidate.isActive)}
                          >
                            Mark {candidate.isActive ? 'Inactive' : 'Active'}
                          </button>
                          <button
                            type="button"
                            className="secondary-btn admin-mini-btn danger-btn"
                            onClick={() => handleDelete(candidate._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}

export default AdminCandidatesPage;
