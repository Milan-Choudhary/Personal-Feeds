import {
  getOrCreatePreferences,
  savePreferences,
  updateUserProfile,
  toggleBookmark as toggleBookmarkService,
  toggleLike as toggleLikeService,
  getBookmarkedArticles as getBookmarkedArticlesByUser,
  getLikedArticles as getLikedArticlesByUser,
  getUserStats as getUserStatsByUser,
  toggleFollow as toggleFollowUser
} from '../services/userService.js';

export const getProfile = async (req, res) => {
  res.json({ user: req.user });
};

export const updateProfile = async (req, res, next) => {
  try {
    const user = await updateUserProfile(req.user._id, req.body);
    return res.json({ user });
  } catch (error) {
    next(error);
  }
};

export const getPreferences = async (req, res, next) => {
  try {
    const preference = await getOrCreatePreferences(req.user._id);
    return res.json({ preference });
  } catch (error) {
    next(error);
  }
};

export const updatePreferences = async (req, res, next) => {
  try {
    const preference = await savePreferences(req.user._id, req.body);
    return res.json({ preference });
  } catch (error) {
    next(error);
  }
};

export const getBookmarkedArticles = async (req, res, next) => {
  try {
    const articles = await getBookmarkedArticlesByUser(req.user._id);
    return res.json({ articles });
  } catch (error) {
    next(error);
  }
};

export const getLikedArticles = async (req, res, next) => {
  try {
    const articles = await getLikedArticlesByUser(req.user._id);
    return res.json({ articles });
  } catch (error) {
    next(error);
  }
};

export const getStats = async (req, res, next) => {
  try {
    const stats = await getUserStatsByUser(req.user._id);

    if (!stats) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json({ stats });
  } catch (error) {
    next(error);
  }
};

export const toggleFollow = async (req, res, next) => {
  try {
    const result = await toggleFollowUser(req.user._id, req.params.id);

    if (!result) {
      return res.status(404).json({ message: 'Writer not found' });
    }

    return res.json(result);
  } catch (error) {
    next(error);
  }
};

export const toggleBookmark = async (req, res, next) => {
  try {
    const user = await toggleBookmarkService(req.user._id, req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json({ user });
  } catch (error) {
    next(error);
  }
};

export const toggleLike = async (req, res, next) => {
  try {
    const user = await toggleLikeService(req.user._id, req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json({ user });
  } catch (error) {
    next(error);
  }
};
