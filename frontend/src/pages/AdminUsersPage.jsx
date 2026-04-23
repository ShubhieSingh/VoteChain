import { useEffect, useState } from 'react';
import {
  createAdminUserRequest,
  deleteAdminUserRequest,
  getAdminUsersRequest,
  updateAdminUserProfileRequest,
  updateAdminUserRoleRequest,
} from '../services/adminService';

function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'voter', walletAddress: '' });
  const [editForm, setEditForm] = useState({ name: '', email: '', walletAddress: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [openMenuId, setOpenMenuId] = useState('');
  const [error, setError] = useState('');

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await getAdminUsersRequest();
      setUsers(data.users || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateUser = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      await createAdminUserRequest({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
        walletAddress: form.walletAddress.trim(),
      });
      setForm({ name: '', email: '', password: '', role: 'voter', walletAddress: '' });
      setShowCreateModal(false);
      await loadUsers();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await updateAdminUserRoleRequest(userId, role);
      await loadUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      await deleteAdminUserRequest(userId);
      await loadUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  const openEdit = (user) => {
    setSelectedUser(user);
    setEditForm({
      name: user.name || '',
      email: user.email || '',
      walletAddress: user.walletAddress || '',
    });
    setShowEditModal(true);
    setOpenMenuId('');
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdateProfile = async (event) => {
    event.preventDefault();
    if (!selectedUser) {
      return;
    }

    try {
      await updateAdminUserProfileRequest(selectedUser._id, {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        walletAddress: editForm.walletAddress.trim(),
      });
      setShowEditModal(false);
      setSelectedUser(null);
      await loadUsers();
    } catch (err) {
      setError(err.message);
    }
  };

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
    <section className="section-shell">
      <div className="section-header">
        <p className="eyebrow">Admin</p>
        <h1>User Management</h1>
        <button type="button" className="primary-btn" onClick={() => setShowCreateModal(true)}>
          Add User
        </button>
      </div>

      {error ? <p className="field-error">{error}</p> : null}

      {loading ? (
        <div className="state-screen">Loading users...</div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Voted In</th>
                <th>Role Action</th>
                <th>More</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td>
                    {user.photoUrl ? (
                      <img className="candidate-thumb" src={resolveImage(user.photoUrl)} alt={user.name} />
                    ) : (
                      <span className="muted-copy">No photo</span>
                    )}
                  </td>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>
                    {user.votedElections?.length
                      ? user.votedElections.map((election) => election.title).join(', ')
                      : 'Not voted'}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="secondary-btn admin-mini-btn"
                      onClick={() => handleRoleChange(user._id, user.role === 'admin' ? 'voter' : 'admin')}
                    >
                      Make {user.role === 'admin' ? 'Voter' : 'Admin'}
                    </button>
                  </td>
                  <td>
                    <div className="menu-wrap">
                      <button
                        type="button"
                        className="menu-trigger"
                        onClick={() => setOpenMenuId((prev) => (prev === user._id ? '' : user._id))}
                      >
                        ...
                      </button>
                      {openMenuId === user._id ? (
                        <div className="menu-dropdown">
                          <button type="button" onClick={() => openEdit(user)}>
                            Edit Profile
                          </button>
                          <button type="button" onClick={() => handleRoleChange(user._id, user.role === 'admin' ? 'voter' : 'admin')}>
                            Toggle Role
                          </button>
                          <button type="button" className="danger-text" onClick={() => handleDeleteUser(user._id)}>
                            Delete User
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showCreateModal ? (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-head">
              <h2>Add User</h2>
              <button type="button" className="secondary-btn" onClick={() => setShowCreateModal(false)}>
                Close
              </button>
            </div>
            <form className="auth-form" onSubmit={handleCreateUser}>
              <label htmlFor="name">Name</label>
              <input id="name" name="name" value={form.name} onChange={handleChange} required />

              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />

              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" value={form.password} onChange={handleChange} minLength={6} required />

              <label htmlFor="role">Role</label>
              <select id="role" name="role" value={form.role} onChange={handleChange}>
                <option value="voter">Voter</option>
                <option value="admin">Admin</option>
              </select>

              <label htmlFor="walletAddress">Wallet Address (optional)</label>
              <input id="walletAddress" name="walletAddress" value={form.walletAddress} onChange={handleChange} />

              <button type="submit" className="primary-btn" disabled={saving}>
                {saving ? 'Creating...' : 'Create User'}
              </button>
            </form>
          </div>
        </div>
      ) : null}

      {showEditModal && selectedUser ? (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-head">
              <h2>Edit User</h2>
              <button type="button" className="secondary-btn" onClick={() => setShowEditModal(false)}>
                Close
              </button>
            </div>
            <form className="auth-form" onSubmit={handleUpdateProfile}>
              <label htmlFor="edit-name">Name</label>
              <input id="edit-name" name="name" value={editForm.name} onChange={handleEditChange} required />

              <label htmlFor="edit-email">Email</label>
              <input id="edit-email" name="email" type="email" value={editForm.email} onChange={handleEditChange} required />

              <label htmlFor="edit-walletAddress">Wallet Address</label>
              <input id="edit-walletAddress" name="walletAddress" value={editForm.walletAddress} onChange={handleEditChange} />

              <button type="submit" className="primary-btn">
                Save Profile
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default AdminUsersPage;
