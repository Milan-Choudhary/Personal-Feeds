import {
  createArticle,
  deleteArticle,
  getArticleById,
  getArticles,
  getArticlesByOwner,
  updateArticle
} from '../services/articleService.js';

export const listArticles = async (req, res, next) => {
  try {
    const articles = await getArticles(req.query);
    res.json({ articles });
  } catch (error) {
    next(error);
  }
};

export const showArticle = async (req, res, next) => {
  try {
    const article = await getArticleById(req.params.id);

    if (!article) {
      return res.status(404).json({ message: 'Article not found' });
    }

    const articleResponse = article.toObject();
    const canRead = Boolean(req.user);

    if (!canRead) {
      delete articleResponse.content;
    }

    return res.json({
      article: {
        ...articleResponse,
        canRead,
        requiresAccount: !canRead
      }
    });
  } catch (error) {
    next(error);
  }
};

export const createNewArticle = async (req, res, next) => {
  try {
    const article = await createArticle(req.body, req.user._id);
    return res.status(201).json({ article });
  } catch (error) {
    next(error);
  }
};

export const editArticle = async (req, res, next) => {
  try {
    const article = await updateArticle(req.params.id, req.body, req.user._id);

    if (!article) {
      return res.status(404).json({ message: 'Article not found or not owned by user' });
    }

    return res.json({ article });
  } catch (error) {
    next(error);
  }
};

export const removeArticle = async (req, res, next) => {
  try {
    const article = await deleteArticle(req.params.id, req.user._id);

    if (!article) {
      return res.status(404).json({ message: 'Article not found or not owned by user' });
    }

    return res.json({ message: 'Article deleted' });
  } catch (error) {
    next(error);
  }
};

export const listMyArticles = async (req, res, next) => {
  try {
    const articles = await getArticlesByOwner(req.user._id);
    return res.json({ articles });
  } catch (error) {
    next(error);
  }
};
