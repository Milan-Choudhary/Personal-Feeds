import { Article } from '../models/Article.js';
import { User } from '../models/User.js';
import { rankArticles } from './recommendationService.js';
import { refreshPublicArticles } from './publicNewsService.js';

const allowedArticleFields = ['title', 'summary', 'description', 'content', 'markdownContent', 'category', 'author', 'image', 'tags'];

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
  await refreshPublicArticles();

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

  const sort = filters.sort === 'latest' ? { publishedAt: -1, createdAt: -1 } : { publishedAt: -1, createdAt: -1 };

  return Article.find(query).select('-content').sort(sort).populate('owner', 'name email avatar');
};

export const getArticleById = async (articleId) => {
  return Article.findById(articleId).populate('owner', 'name email avatar');
};

export const createArticle = async (payload, userId) => {
  const articlePayload = pickArticlePayload(payload);

  return Article.create({
    ...articlePayload,
    description: articlePayload.description || articlePayload.summary,
    markdownContent: articlePayload.markdownContent || articlePayload.content,
    publishedAt: new Date(),
    readingTime: Math.max(1, Math.ceil([articlePayload.title, articlePayload.summary, articlePayload.content].join(' ').split(/\s+/).filter(Boolean).length / 220)),
    owner: userId
  });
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

export const getRankedArticles = async (filters = {}, user = null) => {
  const articles = await getArticles(filters);
  return rankArticles(articles, user);
};

export const recordArticleRead = async (articleId, userId = null) => {
  await Article.findByIdAndUpdate(articleId, { $inc: { views: 1 } });

  if (userId) {
    await User.findByIdAndUpdate(userId, { $addToSet: { readArticles: articleId } });
  }
};
