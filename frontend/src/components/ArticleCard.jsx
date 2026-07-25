import { Link } from 'react-router-dom';
import { Clock3, LockKeyhole, MoveRight, Timer } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { estimateReadTime, formatDate, isArticleUpdated } from '../utils/helpers.js';

const fallbackImage =
  'https://images.unsplash.com/photo-1495020689067-958852a7765e?auto=format&fit=crop&w=1000&q=80';

const ArticleCard = ({ article }) => {
  const { isAuthenticated } = useAuth();
  const isUpdated = isArticleUpdated(article);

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
            {formatDate(article.createdAt)}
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
          <span className="article-author">By {article.author}</span>
          <Link to={`/articles/${article._id}`} className="text-link">
            {isAuthenticated ? (
              <MoveRight size={16} aria-hidden="true" />
            ) : (
              <LockKeyhole size={15} aria-hidden="true" />
            )}
            {isAuthenticated ? 'Read' : 'Preview'}
          </Link>
        </div>
      </div>
    </article>
  );
};

export default ArticleCard;
