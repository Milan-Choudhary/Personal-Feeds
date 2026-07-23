import { Preference } from '../models/Preference.js';
import { User } from '../models/User.js';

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

