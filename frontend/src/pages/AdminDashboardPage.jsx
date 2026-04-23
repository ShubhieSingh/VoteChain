import { useEffect, useState } from 'react';
import { getAdminOverviewRequest } from '../services/adminService';

function AdminDashboardPage() {
  const [overview, setOverview] = useState({
    totalUsers: 0,
    totalVoters: 0,
    totalAdmins: 0,
    totalCandidates: 0,
    totalVoted: 0,
    votingProgress: 0,
    totalTransactions: 0,
    pendingTransactions: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOverview = async () => {
    try {
      setLoading(true);
      const data = await getAdminOverviewRequest();
      setOverview(data.overview);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, []);

  return (
    <section className="section-shell">
      <div className="section-header admin-head">
        <div>
          <p className="eyebrow">System Admin</p>
          <h1>Election Dashboard</h1>
          <p className="muted-copy">Monitor election state, user distribution, and participation in real time.</p>
        </div>
      </div>
      {error ? <p className="field-error">{error}</p> : null}

      {loading ? (
        <div className="state-screen">Loading dashboard metrics...</div>
      ) : (
        <div className="admin-kpi-board">
          <article className="kpi-card">
            <p className="kpi-label">Total Users</p>
            <p className="kpi-value">{overview.totalUsers}</p>
          </article>
          <article className="kpi-card">
            <p className="kpi-label">Voters</p>
            <p className="kpi-value">{overview.totalVoters}</p>
          </article>
          <article className="kpi-card">
            <p className="kpi-label">Admins</p>
            <p className="kpi-value">{overview.totalAdmins}</p>
          </article>
          <article className="kpi-card">
            <p className="kpi-label">Candidates</p>
            <p className="kpi-value">{overview.totalCandidates}</p>
          </article>
          <article className="kpi-card">
            <p className="kpi-label">Votes Cast</p>
            <p className="kpi-value">{overview.totalVoted}</p>
          </article>
          <article className="kpi-card">
            <p className="kpi-label">Participation</p>
            <p className="kpi-value">{overview.votingProgress}%</p>
          </article>
          <article className="kpi-card">
            <p className="kpi-label">Vote Transactions</p>
            <p className="kpi-value">{overview.totalTransactions}</p>
          </article>
          <article className="kpi-card">
            <p className="kpi-label">Pending Transactions</p>
            <p className="kpi-value">{overview.pendingTransactions}</p>
          </article>
        </div>
      )}

      <div className="admin-note-block">
        <h2>Admin Actions</h2>
        <p className="muted-copy">Use Candidate Management to add candidates, User Management to manage roles/vote status, and Transaction Lookup to audit blockchain transactions.</p>
      </div>
    </section>
  );
}

export default AdminDashboardPage;
