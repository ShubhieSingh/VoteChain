import { useState } from 'react';
import { ethers } from 'ethers';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import WalletBadge from '../components/WalletBadge';

function RegisterPage() {
  const navigate = useNavigate();
  const { register, isAuthenticated } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    walletAddress: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [connectLoading, setConnectLoading] = useState(false);
  const [connectError, setConnectError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/candidates" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const connectWallet = async () => {
    setConnectError('');

    if (!window.ethereum) {
      setConnectError('MetaMask not detected');
      return;
    }

    try {
      setConnectLoading(true);
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      const walletAddress = accounts[0] || '';

      setForm((prev) => ({ ...prev, walletAddress }));
    } catch {
      setConnectError('Wallet connection failed');
    } finally {
      setConnectLoading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      await register(form);
      navigate('/candidates', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-shell">
      <div className="auth-card auth-card-wide">
        <p className="eyebrow">New voter</p>
        <h1>Create your VoteChain account</h1>

        <WalletBadge
          walletAddress={form.walletAddress}
          onConnect={connectWallet}
          connectLoading={connectLoading}
          connectError={connectError}
        />

        <form onSubmit={handleSubmit} className="auth-form">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" type="text" value={form.name} onChange={handleChange} required />

          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />

          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" value={form.password} onChange={handleChange} minLength={6} required />

          <label htmlFor="walletAddress">Wallet Address</label>
          <input
            id="walletAddress"
            name="walletAddress"
            type="text"
            value={form.walletAddress}
            onChange={handleChange}
            placeholder="0x..."
          />

          {error ? <p className="field-error">{error}</p> : null}

          <button type="submit" className="primary-btn" disabled={loading}>
            {loading ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className="auth-link-row">
          Have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </section>
  );
}

export default RegisterPage;
