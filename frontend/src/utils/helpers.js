export const formatDate = (date) => {
  if (!date) return '';

  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date(date));
};

export const isArticleUpdated = (article = {}) => {
  if (!article?.updatedAt || !article?.createdAt) return false;

  return new Date(article.updatedAt).getTime() !== new Date(article.createdAt).getTime();
};

export const estimateReadTime = (article = {}) => {
  if (article.readingTime) {
    return `${article.readingTime} min read`;
  }

  const text = [article.title, article.summary, article.content].filter(Boolean).join(' ');
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 220));

  return `${minutes} min read`;
};

export const getInitials = (name = '') => {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
};

export const parseTopicInput = (value) => {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};
