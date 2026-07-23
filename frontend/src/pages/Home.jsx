import ArticleCard from '../components/ArticleCard.jsx';
import Loader from '../components/Loader.jsx';
import { useFetchArticles } from '../hooks/useFetchArticles.js';

const Home = () => {
  const { articles, loading, error } = useFetchArticles('/articles');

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

        {loading && <Loader label="Loading articles" />}
        {error && <p className="alert alert-error">{error}</p>}
        {!loading && !articles.length && <p className="empty-state">No articles yet. Sign in to create the first one.</p>}

        <div className="article-grid">
          {articles.map((article) => (
            <ArticleCard key={article._id} article={article} />
          ))}
        </div>
      </section>
    </>
  );
};

export default Home;

