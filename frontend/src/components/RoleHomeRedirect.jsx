import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function RoleHomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="state-screen">Loading session...</div>;
  }

  if (user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  return <Navigate to="/candidates" replace />;
}

export default RoleHomeRedirect;
