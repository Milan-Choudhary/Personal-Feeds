import { Preference } from '../models/Preference.js';
import { User } from '../models/User.js';
import { Article } from '../models/Article.js';

const cleanStringArray = (value) => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((item) => String(item).trim()).filter(Boolean);
};

export const updateUserProfile = async (userId, payload) => {
  const updates = {};

  if (payload.name !== undefined) {
    updates.name = String(payload.name).trim();
  }

  if (payload.avatar !== undefined) {
    updates.avatar = String(payload.avatar).trim();
  }

  if (payload.interests !== undefined) {
    updates.interests = cleanStringArray(payload.interests);
  }

  return User.findByIdAndUpdate(userId, updates, {
    new: true,
    runValidators: true
  });
};

export const getOrCreatePreferences = async (userId) => {
  return Preference.findOneAndUpdate(
    { userId },
    { $setOnInsert: { userId } },
    { new: true, upsert: true, runValidators: true }
  );
};

export const savePreferences = async (userId, payload) => {
  return Preference.findOneAndUpdate(
    { userId },
    {
      categories: cleanStringArray(payload.categories),
      readingTime: payload.readingTime || 'any',
      favoriteTopics: cleanStringArray(payload.favoriteTopics)
    },
    { new: true, upsert: true, runValidators: true }
  );
};

export const toggleBookmark = async (userId, articleId) => {
  const user = await User.findById(userId);

  if (!user) {
    return null;
  }

  const alreadySaved = user.savedArticles.some((savedId) => String(savedId) === String(articleId));

  if (alreadySaved) {
    user.savedArticles.pull(articleId);
  } else {
    user.savedArticles.push(articleId);
  }

  await Article.findByIdAndUpdate(articleId, { $inc: { bookmarks: alreadySaved ? -1 : 1 } });

  if (alreadySaved) {
    await Article.updateOne({ _id: articleId, bookmarks: { $lt: 0 } }, { bookmarks: 0 });
  }

  return user.save();
};

export const toggleLike = async (userId, articleId) => {
  const user = await User.findById(userId);

  if (!user) {
    return null;
  }

  const alreadyLiked = user.likedArticles.some((likedId) => String(likedId) === String(articleId));

  if (alreadyLiked) {
    user.likedArticles.pull(articleId);
  } else {
    user.likedArticles.push(articleId);
  }

  await Article.findByIdAndUpdate(articleId, { $inc: { likes: alreadyLiked ? -1 : 1 } });

  if (alreadyLiked) {
    await Article.updateOne({ _id: articleId, likes: { $lt: 0 } }, { likes: 0 });
  }

  return user.save();
};

export const getBookmarkedArticles = async (userId) => {
  const user = await User.findById(userId).select('savedArticles');

  return Article.find({ _id: { $in: user?.savedArticles || [] } })
    .sort({ createdAt: -1 })
    .populate('owner', 'name email avatar');
};

export const getLikedArticles = async (userId) => {
  const user = await User.findById(userId).select('likedArticles');

  return Article.find({ _id: { $in: user?.likedArticles || [] } })
    .sort({ createdAt: -1 })
    .populate('owner', 'name email avatar');
};

export const getUserStats = async (userId) => {
  const user = await User.findById(userId).select('readArticles followers following');

  if (!user) {
    return null;
  }

  const [readingSummary, createdArticles] = await Promise.all([
    Article.aggregate([
      { $match: { _id: { $in: user.readArticles } } },
      { $group: { _id: null, minutes: { $sum: '$readingTime' } } }
    ]),
    Article.countDocuments({ owner: userId })
  ]);

  return {
    readingTime: readingSummary[0]?.minutes || 0,
    followers: user.followers.length,
    following: user.following.length,
    createdArticles
  };
};

export const toggleFollow = async (userId, targetUserId) => {
  if (String(userId) === String(targetUserId)) {
    const error = new Error('You cannot follow yourself');
    error.statusCode = 400;
    throw error;
  }

  const [user, targetUser] = await Promise.all([
    User.findById(userId).select('following'),
    User.findById(targetUserId).select('followers')
  ]);

  if (!user || !targetUser) {
    return null;
  }

  const alreadyFollowing = user.following.some((id) => String(id) === String(targetUserId));
  const update = alreadyFollowing ? { $pull: { following: userId } } : { $addToSet: { following: targetUserId } };
  const targetUpdate = alreadyFollowing ? { $pull: { followers: userId } } : { $addToSet: { followers: userId } };

  await Promise.all([
    User.updateOne({ _id: userId }, update),
    User.updateOne({ _id: targetUserId }, targetUpdate)
  ]);

  const updatedTarget = await User.findById(targetUserId).select('followers');

  return {
    following: !alreadyFollowing,
    followers: updatedTarget?.followers.length || 0
  };
};
