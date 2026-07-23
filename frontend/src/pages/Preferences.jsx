import { useEffect, useState } from 'react';
import api from '../services/api.js';
import { parseTopicInput } from '../utils/helpers.js';

const categories = ['Technology', 'Design', 'Business', 'Science', 'Culture', 'Health'];

const Preferences = () => {
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [readingTime, setReadingTime] = useState('any');
  const [favoriteTopics, setFavoriteTopics] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadPreferences = async () => {
      try {
        const { data } = await api.get('/users/preferences');
        setSelectedCategories(data.preference.categories || []);
        setReadingTime(data.preference.readingTime || 'any');
        setFavoriteTopics((data.preference.favoriteTopics || []).join(', '));
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load preferences.');
      }
    };

    loadPreferences();
  }, []);

  const toggleCategory = (category) => {
    setSelectedCategories((current) =>
      current.includes(category) ? current.filter((item) => item !== category) : [...current, category]
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');

    try {
      await api.put('/users/preferences', {
        categories: selectedCategories,
        readingTime,
        favoriteTopics: parseTopicInput(favoriteTopics)
      });
      setMessage('Preferences saved.');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save preferences.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="content-section narrow">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Preferences</p>
          <h1>Tune your feed</h1>
        </div>
      </div>

      <form className="settings-panel" onSubmit={handleSubmit}>
        {message && <p className="alert alert-success">{message}</p>}
        {error && <p className="alert alert-error">{error}</p>}

        <fieldset>
          <legend>Favorite categories</legend>
          <div className="choice-grid">
            {categories.map((category) => (
              <label key={category} className="checkbox-choice">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category)}
                  onChange={() => toggleCategory(category)}
                />
                <span>{category}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label>
          Reading time
          <select value={readingTime} onChange={(event) => setReadingTime(event.target.value)}>
            <option value="any">Any length</option>
            <option value="short">Short reads</option>
            <option value="medium">Medium reads</option>
            <option value="long">Long reads</option>
          </select>
        </label>

        <label>
          Favorite topics
          <input
            type="text"
            value={favoriteTopics}
            onChange={(event) => setFavoriteTopics(event.target.value)}
            placeholder="productivity, startups, cities"
          />
        </label>

        <button type="submit" className="button button-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save preferences'}
        </button>
      </form>
    </section>
  );
};

export default Preferences;

