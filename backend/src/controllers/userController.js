import { getOrCreatePreferences, savePreferences, updateUserProfile } from '../services/userService.js';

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
