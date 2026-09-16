import {
  createArticle,
  deleteArticle,
  getArticleById,
  getArticlesByOwner,
  getRankedArticles,
  recordArticleRead,
  updateArticle
} from '../services/articleService.js';

export const listArticles = async (req, res, next) => {
  try {
    const articles = await getRankedArticles(req.query, req.user);
    const savedIds = new Set(req.user?.savedArticles?.map((id) => String(id)) || []);
    const likedIds = new Set(req.user?.likedArticles?.map((id) => String(id)) || []);

    const responseArticles = articles.map((article) => {
      const articleObject = article.toObject ? article.toObject() : article;

      return {
        ...articleObject,
        saved: Boolean(savedIds.has(String(articleObject._id))),
        liked: Boolean(likedIds.has(String(articleObject._id))),
        following: Boolean(
          articleObject.owner?._id &&
            req.user?.following?.some((id) => String(id) === String(articleObject.owner._id))
        ),
        canRead: Boolean(req.user)
      };
    });

    res.json({ articles: responseArticles });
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
    const saved = Boolean(req.user?.savedArticles?.some((id) => String(id) === String(article._id)));
    const liked = Boolean(req.user?.likedArticles?.some((id) => String(id) === String(article._id)));
    const following = Boolean(
      article.owner?._id && req.user?.following?.some((id) => String(id) === String(article.owner._id))
    );
    await recordArticleRead(article._id, req.user?._id);

    if (!canRead) {
      delete articleResponse.content;
    }

    return res.json({
      article: {
        ...articleResponse,
        canRead,
        saved,
        liked,
        following,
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
