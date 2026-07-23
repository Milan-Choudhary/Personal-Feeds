import { useEffect, useState } from 'react';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { getInitials } from '../utils/helpers.js';

const Profile = () => {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', avatar: user?.avatar || '', interests: '' });
  const [preference, setPreference] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const [{ data: profileData }, { data: preferenceData }] = await Promise.all([
          api.get('/users/profile'),
          api.get('/users/preferences')
        ]);

        setUser(profileData.user);
        setForm({
          name: profileData.user.name || '',
          avatar: profileData.user.avatar || '',
          interests: (profileData.user.interests || []).join(', ')
        });
        setPreference(preferenceData.preference);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load profile.');
      }
    };

    loadProfile();
  }, [setUser]);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    try {
      const { data } = await api.put('/users/profile', {
        name: form.name,
        avatar: form.avatar,
        interests: form.interests
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      });
      setUser(data.user);
      setMessage('Profile updated.');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile.');
    }
  };

  return (
    <section className="content-section narrow">
      <div className="profile-header">
        {form.avatar ? (
          <img src={form.avatar} alt="" className="avatar" />
        ) : (
          <div className="avatar avatar-fallback">{getInitials(user?.name)}</div>
        )}
        <div>
          <p className="eyebrow">Profile</p>
          <h1>{user?.name}</h1>
          <p>{user?.email}</p>
        </div>
      </div>

      <form className="settings-panel" onSubmit={handleSubmit}>
        {message && <p className="alert alert-success">{message}</p>}
        {error && <p className="alert alert-error">{error}</p>}
        <label>
          Name
          <input type="text" name="name" value={form.name} onChange={handleChange} />
        </label>
        <label>
          Avatar URL
          <input type="url" name="avatar" value={form.avatar} onChange={handleChange} />
        </label>
        <label>
          Interests
          <input type="text" name="interests" value={form.interests} onChange={handleChange} />
        </label>
        <button type="submit" className="button button-primary">
          Save profile
        </button>
      </form>

      <div className="preference-summary">
        <h2>Preferences</h2>
        <p>Categories: {preference?.categories?.join(', ') || 'Any'}</p>
        <p>Reading time: {preference?.readingTime || 'Any'}</p>
        <p>Topics: {preference?.favoriteTopics?.join(', ') || 'Any'}</p>
      </div>
    </section>
  );
};

export default Profile;

