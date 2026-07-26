import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Trash2, UserRound, X } from 'lucide-react';
import ArticleCard from '../components/ArticleCard.jsx';
import ArticleCardSkeleton from '../components/ArticleCardSkeleton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useFetchArticles } from '../hooks/useFetchArticles.js';
import api from '../services/api.js';

const defaultArticleCategories = ['Technology', 'Design', 'Business', 'Science', 'Culture', 'Health'];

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
  const [categoryOptions, setCategoryOptions] = useState(defaultArticleCategories);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialArticleForm);
  const [customCategory, setCustomCategory] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState(null);

  const resetForm = () => {
    setForm(initialArticleForm);
    setEditingArticleId(null);
    setCustomCategory('');
    setShowForm(false);
    setFormError('');
  };

  const openCreateForm = () => {
    setForm((current) => ({
      ...current,
      author: current.author || user?.name || ''
    }));
    setEditingArticleId(null);
    setShowForm(true);
  };

  const openEditForm = (article) => {
    const category = article.category || '';

    if (category && !categoryOptions.some((option) => option.toLowerCase() === category.toLowerCase())) {
      setCategoryOptions((current) => [...current, category]);
    }

    setForm({
      title: article.title || '',
      summary: article.summary || '',
      content: article.content || '',
      category: categoryOptions.some((option) => option.toLowerCase() === category.toLowerCase()) ? category : '__custom__',
      author: article.author || user?.name || '',
      image: article.image || ''
    });
    setCustomCategory(category && !categoryOptions.some((option) => option.toLowerCase() === category.toLowerCase()) ? category : '');
    setEditingArticleId(article._id);
    setShowForm(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === 'category') {
      setForm((current) => ({ ...current, category: value }));
      if (value !== '__custom__') {
        setCustomCategory('');
      }
      return;
    }

    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleCustomCategoryChange = (event) => {
    setCustomCategory(event.target.value);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    const categoryValue = form.category === '__custom__' ? customCategory.trim() : form.category.trim();
    const submission = {
      ...form,
      category: categoryValue
    };

    const requiredFields = ['title', 'summary', 'content', 'category', 'author'];
    const missingField = requiredFields.find((field) => !submission[field].trim());

    if (missingField) {
      setFormError('Title, summary, content, category, and author are required.');
      return;
    }

    try {
      setSubmitting(true);
      const { data } = editingArticleId
        ? await api.put(`/articles/${editingArticleId}`, submission)
        : await api.post('/articles', submission);

      if (categoryValue && !categoryOptions.some((option) => option.toLowerCase() === categoryValue.toLowerCase())) {
        setCategoryOptions((current) => [...current, categoryValue]);
      }

      if (editingArticleId) {
        setArticles((current) => current.map((article) => (article._id === editingArticleId ? data.article : article)));
      } else {
        setArticles((current) => [data.article, ...current]);
      }

      resetForm();
    } catch (err) {
      setFormError(err.response?.data?.message || (editingArticleId ? 'Unable to update article.' : 'Unable to create article.'));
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
            onClick={() => (showForm ? resetForm() : openCreateForm())}
          >
            {showForm ? <X size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
            {showForm ? 'Close' : 'New article'}
          </button>
        </div>

        {showForm && (
          <form className="settings-panel article-form" onSubmit={handleSubmit}>
            <div className="form-note">
              {editingArticleId
                ? 'Update the article details below. Readers will see the refreshed content and an updated marker.'
                : 'New articles are listed publicly. Visitors can see the title, image, author, category, and summary, while the full story stays available to signed-in readers.'}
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
                  {categoryOptions.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                  <option value="__custom__">Add new category</option>
                </select>
              </label>
              {form.category === '__custom__' && (
                <label>
                  New category
                  <input
                    type="text"
                    name="customCategory"
                    value={customCategory}
                    onChange={handleCustomCategoryChange}
                    placeholder="Enter category name"
                    required
                  />
                </label>
              )}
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
              {submitting ? (editingArticleId ? 'Updating...' : 'Publishing...') : editingArticleId ? 'Update article' : 'Publish article'}
            </button>
          </form>
        )}

        {!showForm && formError && <p className="alert alert-error">{formError}</p>}
        {loading && (
          <div className="article-grid" role="status" aria-live="polite" aria-label="Loading your articles">
            {Array.from({ length: 3 }, (_, index) => (
              <ArticleCardSkeleton key={index} />
            ))}
          </div>
        )}
        {error && <p className="alert alert-error">{error}</p>}
        {!loading && !articles.length && (
          <p className="empty-state">No articles yet. Create one here and it will appear on the public home page.</p>
        )}

        {!loading && (
          <div className="article-grid">
            {articles.map((article) => (
              <div key={article._id} className="managed-article">
                <ArticleCard article={article} />
                <div className="managed-article-actions">
                  <button
                    className="button button-secondary"
                    type="button"
                    onClick={() => openEditForm(article)}
                    aria-label={`Edit ${article.title}`}
                  >
                    <Pencil size={18} aria-hidden="true" />
                    Edit
                  </button>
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
              </div>
            ))}
          </div>
        )}
      </main>
    </section>
  );
};

export default Dashboard;
