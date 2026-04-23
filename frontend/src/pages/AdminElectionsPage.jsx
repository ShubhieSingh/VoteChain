import { useEffect, useState } from 'react';
import { createElectionRequest, getElectionsRequest, updateElectionStatusRequest } from '../services/voteService';

function AdminElectionsPage() {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: '', description: '', startsAt: '', endsAt: '' });

  const loadElections = async () => {
    setLoading(true);
    try {
      const data = await getElectionsRequest();
      setElections(data.elections || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadElections();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      await createElectionRequest({
        title: form.title.trim(),
        description: form.description.trim(),
        startsAt: form.startsAt || null,
        endsAt: form.endsAt || null,
      });
      setForm({ title: '', description: '', startsAt: '', endsAt: '' });
      await loadElections();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (electionId, isActive) => {
    try {
      await updateElectionStatusRequest(electionId, !isActive);
      await loadElections();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="section-shell">
      <div className="section-header">
        <p className="eyebrow">Admin</p>
        <h1>Election Management</h1>
      </div>

      <div className="admin-grid">
        <article className="admin-panel">
          <h2>Create Election</h2>
          <form className="auth-form" onSubmit={handleSubmit}>
            <label htmlFor="title">Title</label>
            <input id="title" name="title" value={form.title} onChange={handleChange} required />

            <label htmlFor="description">Description</label>
            <textarea id="description" name="description" rows={3} value={form.description} onChange={handleChange} />

            <label htmlFor="startsAt">Start Date/Time</label>
            <input id="startsAt" name="startsAt" type="datetime-local" value={form.startsAt} onChange={handleChange} />

            <label htmlFor="endsAt">End Date/Time</label>
            <input id="endsAt" name="endsAt" type="datetime-local" value={form.endsAt} onChange={handleChange} />

            <button type="submit" className="primary-btn" disabled={saving}>
              {saving ? 'Creating...' : 'Create Election'}
            </button>
          </form>
          {error ? <p className="field-error">{error}</p> : null}
        </article>

        <article className="admin-panel">
          <h2>Elections</h2>
          {loading ? (
            <div className="state-screen">Loading elections...</div>
          ) : elections.length === 0 ? (
            <div className="state-screen">No elections created yet.</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Window</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {elections.map((election) => (
                    <tr key={election._id}>
                      <td>
                        <strong>{election.title}</strong>
                        <p className="muted-copy">{election.description || 'No description'}</p>
                      </td>
                      <td>
                        {election.startsAt ? new Date(election.startsAt).toLocaleString() : 'Open'} -{' '}
                        {election.endsAt ? new Date(election.endsAt).toLocaleString() : 'No end'}
                      </td>
                      <td>{election.isActive ? 'Active' : 'Inactive'}</td>
                      <td>
                        <button
                          type="button"
                          className="secondary-btn admin-mini-btn"
                          onClick={() => handleToggleStatus(election._id, election.isActive)}
                        >
                          Mark {election.isActive ? 'Inactive' : 'Active'}
                        </button>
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

export default AdminElectionsPage;
