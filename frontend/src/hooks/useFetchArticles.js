import { useEffect, useState } from 'react';
import api from '../services/api.js';

export const useFetchArticles = (endpoint = '/articles') => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const fetchArticles = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(endpoint);

        if (active) {
          setArticles(data.articles || []);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load articles');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchArticles();

    return () => {
      active = false;
    };
  }, [endpoint]);

  return { articles, loading, error, setArticles };
};

