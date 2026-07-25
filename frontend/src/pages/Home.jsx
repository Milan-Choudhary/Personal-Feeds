import { useMemo, useState } from 'react';
import ArticleCard from '../components/ArticleCard.jsx';
import ArticleCardSkeleton from '../components/ArticleCardSkeleton.jsx';
import { useFetchArticles } from '../hooks/useFetchArticles.js';

const allCategory = 'All';

const Home = () => {
  const { articles, loading, error } = useFetchArticles('/articles');
  const [activeCategory, setActiveCategory] = useState(allCategory);

  const categories = useMemo(() => {
    const articleCategories = articles.map((article) => article.category).filter(Boolean);

    return [allCategory, ...new Set(articleCategories)];
  }, [articles]);

  const visibleArticles = useMemo(() => {
    if (activeCategory === allCategory) {
      return articles;
    }

    return articles.filter((article) => article.category === activeCategory);
  }, [activeCategory, articles]);

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">Personal Feed</p>
          <h1>Read, save, and shape a calmer article feed.</h1>
          <p>
            A focused home for articles, preferences, and profile-backed reading habits.
          </p>
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Featured</p>
            <h2>Latest Articles</h2>
          </div>
        </div>

        {!loading && categories.length > 1 && (
          <div className="category-filter" aria-label="Filter articles by category">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={category === activeCategory ? 'active' : ''}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="article-grid" role="status" aria-live="polite" aria-label="Loading articles">
            {Array.from({ length: 6 }, (_, index) => (
              <ArticleCardSkeleton key={index} />
            ))}
          </div>
        )}
        {error && <p className="alert alert-error">{error}</p>}
        {!loading && !articles.length && <p className="empty-state">No articles yet. Sign in to create the first one.</p>}
        {!loading && articles.length > 0 && !visibleArticles.length && (
          <p className="empty-state">No articles match this category yet.</p>
        )}

        {!loading && (
          <div className="article-grid">
            {visibleArticles.map((article) => (
              <ArticleCard key={article._id} article={article} />
            ))}
          </div>
        )}
      </section>
    </>
  );
};

export default Home;
