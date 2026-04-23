import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Sidebar() {
  const { user } = useAuth();

  return (
    <aside className="sidebar-shell">
      <div>
        <p className="sidebar-eyebrow">Workspace</p>
        <h1 className="sidebar-brand">Dashboard</h1>
        <p className="sidebar-sub">Election operations and voting views</p>
      </div>

      <nav className="sidebar-nav">
        {user?.role === 'admin' ? (
          <>
            <NavLink to="/admin" className="sidebar-link" end>
              Overview
            </NavLink>
            <NavLink to="/admin/elections" className="sidebar-link">
              Elections
            </NavLink>
            <NavLink to="/admin/candidates" className="sidebar-link">
              Candidate Management
            </NavLink>
            <NavLink to="/admin/users" className="sidebar-link">
              User Management
            </NavLink>
            <NavLink to="/admin/transactions" className="sidebar-link">
              Transaction Lookup
            </NavLink>
          </>
        ) : (
          <>
            <NavLink to="/candidates" className="sidebar-link">
              Cast Vote
            </NavLink>
            <NavLink to="/profile" className="sidebar-link">
              Profile
            </NavLink>
            <NavLink to="/my-transactions" className="sidebar-link">
              My Transactions
            </NavLink>
          </>
        )}
      </nav>

      <div className="sidebar-footer">
        <span className="user-chip">{user?.role || 'voter'}</span>
      </div>
    </aside>
  );
}

export default Sidebar;
