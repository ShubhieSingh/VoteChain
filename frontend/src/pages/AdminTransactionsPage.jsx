import { useState } from 'react';
import { getTransactionRequest } from '../services/voteService';
import { getAdminTransactionsRequest } from '../services/adminService';

function AdminTransactionsPage() {
  const [hash, setHash] = useState('');
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState('');
  const [transaction, setTransaction] = useState(null);
  const [transactions, setTransactions] = useState([]);

  const loadHistory = async () => {
    setHistoryLoading(true);
    try {
      const data = await getAdminTransactionsRequest();
      setTransactions(data.transactions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleLookup = async (event) => {
    event.preventDefault();

    if (!hash.trim()) {
      setError('Transaction hash is required');
      setTransaction(null);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await getTransactionRequest(hash.trim());
      setTransaction(data.transaction);
    } catch (err) {
      setTransaction(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section-shell">
      <div className="section-header">
        <p className="eyebrow">Admin</p>
        <h1>Transaction Lookup</h1>
      </div>

      <article className="admin-panel">
        <div className="modal-head">
          <h2>Lookup Transaction</h2>
          <button type="button" className="secondary-btn" onClick={loadHistory}>
            {historyLoading ? 'Refreshing...' : 'Refresh Vote Transactions'}
          </button>
        </div>

        <form className="auth-form" onSubmit={handleLookup}>
          <label htmlFor="hash">Transaction Hash</label>
          <input
            id="hash"
            name="hash"
            value={hash}
            onChange={(event) => setHash(event.target.value)}
            placeholder="0x..."
            required
          />
          <button type="submit" className="primary-btn" disabled={loading}>
            {loading ? 'Checking...' : 'Lookup Transaction'}
          </button>
        </form>

        {error ? <p className="field-error">{error}</p> : null}

        {transaction ? (
          <div className="tx-box">
            <p className="tx-title">Hash</p>
            <p className="tx-hash">{transaction.hash}</p>
            <p className="tx-status">Status: {transaction.status}</p>
            <p className="muted-copy">From: {transaction.from}</p>
            <p className="muted-copy">To: {transaction.to}</p>
            <p className="muted-copy">Block: {transaction.blockNumber || 'Pending'}</p>
            <p className="muted-copy">Confirmations: {transaction.confirmations}</p>
          </div>
        ) : null}

        <h2>Recent Vote Transactions</h2>
        {transactions.length === 0 ? (
          <div className="state-screen">No vote transactions logged yet. Click refresh to load latest.</div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Tx Hash</th>
                  <th>Voter Ref</th>
                  <th>Status</th>
                  <th>Block</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((item) => (
                  <tr key={item._id}>
                    <td>{item.txHash}</td>
                    <td>{item.voterRef}</td>
                    <td>{item.status}</td>
                    <td>{item.blockNumber || 'Pending'}</td>
                    <td>{new Date(item.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </section>
  );
}

export default AdminTransactionsPage;
