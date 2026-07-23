import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, UserRound, X } from 'lucide-react';
import ArticleCard from '../components/ArticleCard.jsx';
import Loader from '../components/Loader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetchArticles } from '../hooks/useFetchArticles.js';
import api from '../services/api.js';

const articleCategories = ['Technology', 'Design', 'Business', 'Science', 'Culture', 'Health'];

const initialArticleForm = {
  title: '',
  summary: '',
  content: '',
  category: '',
  author: '',
  image: ''
};

const Dashboard = () => {
  const { user } = useAuth();
  const { articles, loading, error, setArticles } = useFetchArticles('/users/articles');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialArticleForm);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const openForm = () => {
    setForm((current) => ({
      ...current,
      author: current.author || user?.name || ''
    }));
    setShowForm(true);
  };

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    const requiredFields = ['title', 'summary', 'content', 'category', 'author'];
    const missingField = requiredFields.find((field) => !form[field].trim());

    if (missingField) {
      setFormError('Title, summary, content, category, and author are required.');
      return;
    }

    try {
      setSubmitting(true);
      const { data } = await api.post('/articles', form);
      setArticles((current) => [data.article, ...current]);
      setForm(initialArticleForm);
      setShowForm(false);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Unable to create article.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (articleId) => {
    try {
      await api.delete(`/articles/${articleId}`);
      setArticles((current) => current.filter((article) => article._id !== articleId));
    } catch (err) {
      setFormError(err.response?.data?.message || 'Unable to delete article.');
    }
  };

  return (
    <section className="dashboard-layout">
      <aside className="sidebar">
        <h1>Dashboard</h1>
        <Link to="/profile" className="sidebar-link">
          <UserRound size={18} aria-hidden="true" />
          Profile
        </Link>
        <Link to="/preferences" className="sidebar-link">
          Preferences
        </Link>
      </aside>

      <main className="dashboard-main">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Signed in as {user?.name}</p>
            <h2>Your Articles</h2>
          </div>
          <button
            className="button button-primary"
            type="button"
            onClick={() => (showForm ? setShowForm(false) : openForm())}
          >
            {showForm ? <X size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
            {showForm ? 'Close' : 'New article'}
          </button>
        </div>

        {showForm && (
          <form className="settings-panel article-form" onSubmit={handleSubmit}>
            <div className="form-note">
              New articles are listed publicly. Visitors can see the title, image, author, category, and summary,
              while the full story stays available to signed-in readers.
            </div>
            {formError && <p className="alert alert-error">{formError}</p>}
            <div className="form-grid">
              <label>
                Title
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  maxLength="160"
                  required
                  placeholder="A clear, specific headline"
                />
              </label>
              <label>
                Category
                <select name="category" value={form.category} onChange={handleChange} required>
                  <option value="">Select a category</option>
                  {articleCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Summary
              <textarea
                name="summary"
                value={form.summary}
                onChange={handleChange}
                maxLength="320"
                rows="3"
                required
                placeholder="The public preview readers see before signing in"
              />
              <span className="field-hint">{form.summary.length}/320 characters</span>
            </label>
            <label>
              Content
              <textarea
                name="content"
                value={form.content}
                onChange={handleChange}
                rows="9"
                required
                placeholder="Write the full article body"
              />
            </label>
            <div className="form-grid">
              <label>
                Author
                <input name="author" value={form.author} onChange={handleChange} required />
              </label>
              <label>
                Image URL
                <input
                  type="url"
                  name="image"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                />
              </label>
            </div>
            <button type="submit" className="button button-primary" disabled={submitting}>
              {submitting ? 'Publishing...' : 'Publish article'}
            </button>
          </form>
        )}

        {!showForm && formError && <p className="alert alert-error">{formError}</p>}
        {loading && <Loader label="Loading your articles" />}
        {error && <p className="alert alert-error">{error}</p>}
        {!loading && !articles.length && (
          <p className="empty-state">No articles yet. Create one here and it will appear on the public home page.</p>
        )}

        <div className="article-grid">
          {articles.map((article) => (
            <div key={article._id} className="managed-article">
              <ArticleCard article={article} />
              <button
                className="button button-danger"
                type="button"
                onClick={() => handleDelete(article._id)}
                aria-label={`Delete ${article.title}`}
              >
                <Trash2 size={18} aria-hidden="true" />
                Delete
              </button>
            </div>
          ))}
        </div>
      </main>
    </section>
  );
};

export default Dashboard;
