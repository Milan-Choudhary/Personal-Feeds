import React, { useEffect, useState } from 'react';
import api from '../services/api.js';
import ArticleCard from '../components/ArticleCard.jsx';
import ArticleCardSkeleton from '../components/ArticleCardSkeleton.jsx';

const Bookmarks = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBookmarks = async () => {
    setLoading(true);
    setError('');

    try {
      const { data } = await api.get('/users/bookmarks');
      setArticles(data.articles || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load bookmarks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const handleBookmarkToggle = (saved, articleId) => {
    // If an article was un-saved, remove it from the list immediately
    if (!saved) {
      setArticles((current) => current.filter((a) => a._id !== articleId));
    }
  };

  return (
    <div>
      <div className="section-heading">
        <div>
          <h2>Bookmarked Articles</h2>
          <p className="eyebrow">Saved for later</p>
        </div>
      </div>

      {loading && (
        <div className="article-grid" role="status" aria-live="polite">
          {Array.from({ length: 3 }, (_, i) => (
            <ArticleCardSkeleton key={i} />
          ))}
        </div>
      )}

      {error && <p className="alert alert-error">{error}</p>}

      {!loading && !articles.length && <p className="empty-state">You haven't bookmarked any articles yet.</p>}

      {!loading && articles.length > 0 && (
        <div className="article-grid">
          {articles.map((article) => (
            <ArticleCard key={article._id} article={article} onBookmarkToggle={handleBookmarkToggle} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Bookmarks;
