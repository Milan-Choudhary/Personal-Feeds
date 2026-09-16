import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Bookmark, Heart } from 'lucide-react';
import Loader from '../components/Loader.jsx';
import FollowButton from '../components/FollowButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import { formatDate, isArticleUpdated } from '../utils/helpers.js';

const fallbackImage =
  'https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=1400&q=80';

const ArticleView = () => {
  const { id } = useParams();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [liked, setLiked] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const loadArticle = async () => {
      try {
        const { data } = await api.get(`/articles/${id}`);
        setArticle(data.article);
        setSaved(Boolean(data.article?.saved));
        setLiked(Boolean(data.article?.liked));
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load article.');
      } finally {
        setLoading(false);
      }
    };

    loadArticle();
  }, [id]);

  const handleToggleBookmark = async () => {
    if (!isAuthenticated || busy) return;

    setBusy(true);

    try {
      await api.post(`/users/articles/${id}/bookmark`);
      setSaved((current) => !current);
    } catch {
      // ignore
    } finally {
      setBusy(false);
    }
  };

  const handleToggleLike = async () => {
    if (!isAuthenticated || busy) return;

    setBusy(true);

    try {
      await api.post(`/users/articles/${id}/like`);
      setLiked((current) => !current);
    } catch {
      // ignore
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader label="Loading article" />;
  if (error) return <p className="alert alert-error page-alert">{error}</p>;
  if (!article) return <p className="empty-state">Article not found.</p>;

  const isUpdated = isArticleUpdated(article);

  return (
    <article className="article-view">
      <div className="article-view-header">
        <span className="tag">{article.category}</span>
        <h1>{article.title}</h1>
        <p>{article.summary}</p>
        <div className="meta-row article-author-row">
          <span>By {article.author}</span>
          <FollowButton owner={article.owner} following={article.following} />
          <span>{formatDate(article.publishedAt || article.createdAt)}</span>
          {isUpdated && <span className="updated-pill">Updated {formatDate(article.updatedAt)}</span>}
        </div>
      </div>
      <img src={article.image || fallbackImage} alt="" className="article-hero-image" />
      {isAuthenticated && (
        <div className="article-view-actions">
          <button
            type="button"
            className={`button button-secondary ${saved ? 'active-action saved-action' : ''}`}
            onClick={handleToggleBookmark}
            disabled={busy}
            aria-pressed={saved}
          >
            <Bookmark size={18} className="action-icon" aria-hidden="true" />
            {saved ? 'Saved' : 'Save'}
          </button>
          <button
            type="button"
            className={`button button-secondary ${liked ? 'active-action liked-action' : ''}`}
            onClick={handleToggleLike}
            disabled={busy}
            aria-pressed={liked}
          >
            <Heart size={18} className="action-icon" aria-hidden="true" />
            {liked ? 'Liked' : 'Like'}
          </button>
        </div>
      )}
      {article.canRead ? (
        <div className="article-content">
          {(article.content || article.markdownContent || '').split('\n').map((paragraph, index) => (
            <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
          ))}
        </div>
      ) : (
        <aside className="reading-gate" aria-labelledby="reading-gate-title">
          <p className="eyebrow">Members only</p>
          <h2 id="reading-gate-title">Create an account to continue reading.</h2>
          <p>
            Article previews are public, but full stories are available after sign in so your reading history,
            preferences, and saved feed stay connected to your account.
          </p>
          <div className="gate-actions">
            <Link className="button button-primary" to="/register" state={{ from: location }}>
              Create account
            </Link>
            <Link className="button button-secondary" to="/login" state={{ from: location }}>
              Sign in
            </Link>
          </div>
        </aside>
      )}
    </article>
  );
};

export default ArticleView;
