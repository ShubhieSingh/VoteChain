function WalletBadge({ walletAddress, onConnect, connectLoading, connectError }) {
  return (
    <div className="wallet-badge">
      <p className="wallet-label">Wallet</p>
      <p className="wallet-value">{walletAddress || 'Not connected'}</p>
      <button type="button" className="secondary-btn" onClick={onConnect} disabled={connectLoading}>
        {connectLoading ? 'Connecting...' : walletAddress ? 'Reconnect' : 'Connect MetaMask'}
      </button>
      {connectError ? <p className="field-error">{connectError}</p> : null}
    </div>
  );
}

export default WalletBadge;
