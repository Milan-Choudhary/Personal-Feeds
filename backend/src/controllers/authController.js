import { loginUser, registerUser } from '../services/authService.js';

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

export const getMe = async (req, res) => {
  return res.json({ user: req.user });
};
