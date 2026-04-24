import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const pageTitle =
    location.pathname === '/app/admin'
      ? 'Overview'
      : location.pathname === '/app/admin/elections'
        ? 'Election Management'
      : location.pathname === '/app/admin/candidates'
        ? 'Candidate Management'
      : location.pathname === '/app/admin/users'
          ? 'User Management'
      : location.pathname === '/app/admin/transactions'
            ? 'Transaction Lookup'
      : location.pathname === '/app/my-transactions'
        ? 'My Transactions'
      : location.pathname === '/app/profile'
        ? 'Profile'
        : 'Cast Vote';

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
    <header className="main-nav dashboard-topbar">
      <div className="topbar-left">
        <Link to="/app/candidates" className="brand-link">
          VoteChain
        </Link>
        <div className="topbar-meta">
          <span className="brand-tag">Blockchain E-Voting</span>
          <span className="page-indicator">{pageTitle}</span>
        </div>
      </div>

      <div className="topbar-actions">
        {user?.photoUrl ? <img className="navbar-avatar" src={resolveImage(user.photoUrl)} alt={user?.name || 'User'} /> : null}
        <span className="topbar-user">{user?.name || 'User'}</span>
        <span className="user-chip">{user?.role || 'voter'}</span>
        <button type="button" className="secondary-btn" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;
