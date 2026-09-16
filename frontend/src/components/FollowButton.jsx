import { UserCheck, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';

const FollowButton = ({ owner, following = false, onChange }) => {
  const { user, setUser, isAuthenticated } = useAuth();
  const [isFollowing, setIsFollowing] = useState(Boolean(following));
  const [busy, setBusy] = useState(false);

  if (!isAuthenticated || !owner?._id || String(owner._id) === String(user?._id)) {
    return null;
  }

  const handleToggle = async () => {
    if (busy) return;

    setBusy(true);

    try {
      const { data } = await api.post(`/users/${owner._id}/follow`);
      setIsFollowing(data.following);
      setUser((current) => {
        if (!current) return current;

        const followingIds = current.following || [];
        const nextFollowing = data.following
          ? [...followingIds, owner._id]
          : followingIds.filter((id) => String(id) !== String(owner._id));

        return { ...current, following: nextFollowing };
      });
      onChange?.(data.following);
      window.dispatchEvent(new Event('user-stats-updated'));
    } catch {
      // Keep the current state when the follow request fails.
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      className={`button button-secondary follow-button ${isFollowing ? 'following-action' : ''}`}
      onClick={handleToggle}
      disabled={busy}
      aria-pressed={isFollowing}
      aria-label={`${isFollowing ? 'Unfollow' : 'Follow'} ${owner.name || 'writer'}`}
    >
      {isFollowing ? <UserCheck size={15} aria-hidden="true" /> : <UserPlus size={15} aria-hidden="true" />}
      {isFollowing ? 'Following' : 'Follow'}
    </button>
  );
};

export default FollowButton;
