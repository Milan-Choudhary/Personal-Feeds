import { Article } from '../models/Article.js';

const allowedArticleFields = ['title', 'summary', 'content', 'category', 'author', 'image'];

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

const pickArticlePayload = (payload) => {
  return allowedArticleFields.reduce((updates, field) => {
    if (payload[field] !== undefined) {
      updates[field] = typeof payload[field] === 'string' ? payload[field].trim() : payload[field];
    }

    return updates;
  }, {});
};

export const getArticles = async (filters = {}) => {
  const query = {};

  if (filters.category) {
    query.category = String(filters.category).trim();
  }

  if (filters.author) {
    query.author = new RegExp(escapeRegex(String(filters.author).trim()), 'i');
  }

  if (filters.search) {
    query.$text = { $search: String(filters.search).trim() };
  }

  return Article.find(query).select('-content').sort({ createdAt: -1 }).populate('owner', 'name email avatar');
};

export const getArticleById = async (articleId) => {
  return Article.findById(articleId).populate('owner', 'name email avatar');
};

export const createArticle = async (payload, userId) => {
  return Article.create({ ...pickArticlePayload(payload), owner: userId });
};

export const updateArticle = async (articleId, payload, userId) => {
  return Article.findOneAndUpdate({ _id: articleId, owner: userId }, pickArticlePayload(payload), {
    new: true,
    runValidators: true
  });
};

export const deleteArticle = async (articleId, userId) => {
  return Article.findOneAndDelete({ _id: articleId, owner: userId });
};

export const getArticlesByOwner = async (userId) => {
  return Article.find({ owner: userId }).sort({ createdAt: -1 });
};
