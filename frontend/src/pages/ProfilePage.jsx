import { useAuth } from '../context/AuthContext';
import { updateProfileRequest } from '../services/authService';
import { useEffect, useState } from 'react';

function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [photo, setPhoto] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setName(user?.name || '');
  }, [user?.name]);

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

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    try {
      await updateProfileRequest({ name: name.trim(), photo });
      await refreshProfile();
      setPhoto(null);
      setMessage('Profile updated successfully');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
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
          <p className="profile-label">Photo</p>
          {user?.photoUrl ? (
            <img className="profile-photo" src={resolveImage(user.photoUrl)} alt={user?.name || 'User'} />
          ) : (
            <p className="profile-value">No photo uploaded</p>
          )}
        </article>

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
          <p className="profile-label">Voter Identity</p>
          <p className="profile-value">{user?.walletAddress || 'Pending generation'}</p>
        </article>
      </div>

      <article className="admin-panel">
        <h2>Update Profile</h2>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="profile-name">Name</label>
          <input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} />

          <label htmlFor="profile-photo">Upload Photo</label>
          <input id="profile-photo" type="file" accept="image/*" onChange={(event) => setPhoto(event.target.files?.[0] || null)} />

          <button type="submit" className="primary-btn" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
        {message ? <p className="status-pill">{message}</p> : null}
        {error ? <p className="field-error">{error}</p> : null}
      </article>

      <p className="muted-copy">VoteChain uses backend relayer mode. A deterministic voter identity is generated automatically for every account.</p>
    </section>
  );
}

export default ProfilePage;
