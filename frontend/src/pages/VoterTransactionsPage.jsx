import { useEffect, useState } from 'react';
import { getMyTransactionsRequest } from '../services/voteService';

function VoterTransactionsPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const data = await getMyTransactionsRequest();
      setTransactions(data.transactions || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  return (
    <section className="section-shell">
      <div className="section-header">
        <p className="eyebrow">Voter</p>
        <h1>My Vote Transactions</h1>
        <button type="button" className="secondary-btn" onClick={loadTransactions}>
          Refresh
        </button>
      </div>

      {error ? <p className="field-error">{error}</p> : null}

      {loading ? (
        <div className="state-screen">Loading your transactions...</div>
      ) : transactions.length === 0 ? (
        <div className="state-screen">No vote transactions found for your account yet.</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Transaction Hash</th>
                <th>Status</th>
                <th>Block</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((item) => (
                <tr key={item._id}>
                  <td>{item.txHash}</td>
                  <td>{item.status}</td>
                  <td>{item.blockNumber || 'Pending'}</td>
                  <td>{new Date(item.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default VoterTransactionsPage;
