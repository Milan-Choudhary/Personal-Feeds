import React, { useEffect, useState } from 'react';
import api from '../services/api.js';
import ArticleCard from '../components/ArticleCard.jsx';
import ArticleCardSkeleton from '../components/ArticleCardSkeleton.jsx';

const Liked = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLiked = async () => {
    setLoading(true);
    setError('');

    try {
      const { data } = await api.get('/users/likes');
      setArticles(data.articles || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load liked articles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiked();
  }, []);

  const handleLikeToggle = (liked, articleId) => {
    // If an article was un-liked, remove it from the list immediately
    if (!liked) {
      setArticles((current) => current.filter((a) => a._id !== articleId));
    }
  };

  return (
    <div>
      <div className="section-heading">
        <div>
          <h2>Liked Articles</h2>
          <p className="eyebrow">Content you've liked</p>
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

      {!loading && !articles.length && <p className="empty-state">You haven't liked any articles yet.</p>}

      {!loading && articles.length > 0 && (
        <div className="article-grid">
          {articles.map((article) => (
            <ArticleCard key={article._id} article={article} onLikeToggle={handleLikeToggle} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Liked;
