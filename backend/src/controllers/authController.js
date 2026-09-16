import {
  findUserForPasswordReset,
  loginUser,
  registerUser,
  resetUserPassword
} from '../services/authService.js';

export const register = async (req, res, next) => {
  try {
    const authPayload = await registerUser(req.body);
    return res.status(201).json(authPayload);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const authPayload = await loginUser(req.body);
    return res.json(authPayload);
  } catch (error) {
    next(error);
  }
};

export const checkPasswordResetEmail = async (req, res, next) => {
  try {
    const result = await findUserForPasswordReset(req.body);
    return res.json(result);
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const result = await resetUserPassword(req.body);
    return res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res) => {
  return res.json({ user: req.user });
};
