import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import VoterRoute from './components/VoterRoute';
import RoleHomeRedirect from './components/RoleHomeRedirect';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import CandidatesPage from './pages/CandidatesPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminElectionsPage from './pages/AdminElectionsPage';
import AdminCandidatesPage from './pages/AdminCandidatesPage';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminTransactionsPage from './pages/AdminTransactionsPage';
import VoterTransactionsPage from './pages/VoterTransactionsPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<RoleHomeRedirect />} />
        <Route
          path="/candidates"
          element={
            <VoterRoute>
              <CandidatesPage />
            </VoterRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <VoterRoute>
              <ProfilePage />
            </VoterRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboardPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/elections"
          element={
            <AdminRoute>
              <AdminElectionsPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/candidates"
          element={
            <AdminRoute>
              <AdminCandidatesPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <AdminRoute>
              <AdminUsersPage />
            </AdminRoute>
          }
        />
        <Route
          path="/my-transactions"
          element={
            <VoterRoute>
              <VoterTransactionsPage />
            </VoterRoute>
          }
        />
        <Route
          path="/admin/transactions"
          element={
            <AdminRoute>
              <AdminTransactionsPage />
            </AdminRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
