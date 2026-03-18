import { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import WalletBadge from '../components/WalletBadge';
import { useAuth } from '../context/AuthContext';

function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const [connectLoading, setConnectLoading] = useState(false);
  const [connectError, setConnectError] = useState('');
  const [walletAddress, setWalletAddress] = useState('');

  useEffect(() => {
    setWalletAddress(user?.walletAddress || '');
  }, [user?.walletAddress]);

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
      setWalletAddress(accounts[0] || '');
      await refreshProfile();
    } catch {
      setConnectError('Wallet connection failed');
    } finally {
      setConnectLoading(false);
    }
  };

  return (
    <section className="section-shell">
      <div className="section-header">
        <p className="eyebrow">Profile</p>
        <h1>Voter details</h1>
      </div>

      <div className="profile-grid">
        <article className="profile-card">
          <p className="profile-label">Name</p>
          <p className="profile-value">{user?.name}</p>
        </article>

        <article className="profile-card">
          <p className="profile-label">Email</p>
          <p className="profile-value">{user?.email}</p>
        </article>

        <article className="profile-card">
          <p className="profile-label">Role</p>
          <p className="profile-value">{user?.role}</p>
        </article>

        <article className="profile-card">
          <p className="profile-label">Vote Status</p>
          <p className="profile-value">{user?.hasVoted ? 'Voted' : 'Not voted yet'}</p>
        </article>
      </div>

      <WalletBadge
        walletAddress={walletAddress}
        onConnect={connectWallet}
        connectLoading={connectLoading}
        connectError={connectError}
      />

      <p className="muted-copy">Wallet address updates are handled at registration. Reconnect here to verify current MetaMask account.</p>
    </section>
  );
}

export default ProfilePage;
