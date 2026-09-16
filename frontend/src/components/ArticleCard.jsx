import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Clock3, Heart, LockKeyhole, MoveRight, Timer } from 'lucide-react';
import FollowButton from './FollowButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import { estimateReadTime, formatDate, isArticleUpdated } from '../utils/helpers.js';

const fallbackImage =
  'https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=1000&q=80';

const ArticleCard = ({ article, onBookmarkToggle, onLikeToggle }) => {
  const { isAuthenticated } = useAuth();
  const isUpdated = isArticleUpdated(article);
  const [saved, setSaved] = useState(article.saved || false);
  const [liked, setLiked] = useState(article.liked || false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setSaved(Boolean(article.saved));
    setLiked(Boolean(article.liked));
  }, [article.saved, article.liked]);

  const handleToggleBookmark = async () => {
    if (!isAuthenticated || busy) return;

    setBusy(true);

    try {
      await api.post(`/users/articles/${article._id}/bookmark`);
      setSaved((current) => {
        const next = !current;
        try {
          onBookmarkToggle?.(next, article._id);
        } catch (e) {
          // ignore
        }
        return next;
      });
    } catch {
      // ignore failures silently
    } finally {
      setBusy(false);
    }
  };

  const handleToggleLike = async () => {
    if (!isAuthenticated || busy) return;

    setBusy(true);

    try {
      await api.post(`/users/articles/${article._id}/like`);
      setLiked((current) => {
        const next = !current;
        try {
          onLikeToggle?.(next, article._id);
        } catch (e) {
          // ignore
        }
        return next;
      });
    } catch {
      // ignore failures silently
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="article-card">
      <Link to={`/articles/${article._id}`} className="article-image-link" aria-label={`Read ${article.title}`}>
        <img src={article.image || fallbackImage} alt="" className="article-image" loading="lazy" />
      </Link>
      <div className="article-body">
        <div className="meta-row">
          <span className="tag">{article.category}</span>
          {isUpdated && (
            <span className="updated-pill">Updated {formatDate(article.updatedAt)}</span>
          )}
          <span>
            <Clock3 size={15} aria-hidden="true" />
            {formatDate(article.publishedAt || article.createdAt)}
          </span>
          <span>
            <Timer size={15} aria-hidden="true" />
            {estimateReadTime(article)}
          </span>
        </div>
        <h2>
          <Link to={`/articles/${article._id}`}>{article.title}</Link>
        </h2>
        <p>{article.summary}</p>
        <div className="article-card-footer">
          <div className="article-author-row">
            <span className="article-author">By {article.author}</span>
            <FollowButton owner={article.owner} following={article.following} />
          </div>
          <div className="article-card-actions">
            {isAuthenticated && (
              <button
                type="button"
                className={`button button-secondary ${saved ? 'active-action saved-action' : ''}`}
                onClick={handleToggleBookmark}
                disabled={busy}
                aria-pressed={saved}
              >
                <Bookmark size={16} className="action-icon" aria-hidden="true" />
                {saved ? 'Saved' : 'Save'}
              </button>
            )}
            {isAuthenticated && (
              <button
                type="button"
                className={`button button-secondary ${liked ? 'active-action liked-action' : ''}`}
                onClick={handleToggleLike}
                disabled={busy}
                aria-pressed={liked}
              >
                <Heart size={16} className="action-icon" aria-hidden="true" />
                {liked ? 'Liked' : 'Like'}
              </button>
            )}
            <Link to={`/articles/${article._id}`} className="text-link primary-action">
              {isAuthenticated ? (
                <MoveRight size={16} aria-hidden="true" />
              ) : (
                <LockKeyhole size={15} aria-hidden="true" />
              )}
              {isAuthenticated ? 'Read' : 'Preview'}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};

export default ArticleCard;
