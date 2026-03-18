import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="main-nav">
      <div className="brand-wrap">
        <Link to="/candidates" className="brand-link">
          VoteChain
        </Link>
        <span className="brand-tag">Blockchain E-Voting</span>
      </div>

      <nav className="nav-links">
        <NavLink to="/candidates" className="nav-link">
          Candidates
        </NavLink>
        <NavLink to="/profile" className="nav-link">
          Profile
        </NavLink>
      </nav>

      <div className="user-actions">
        <span className="user-chip">{user?.role || 'voter'}</span>
        <button type="button" className="secondary-btn" onClick={logout}>
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;
