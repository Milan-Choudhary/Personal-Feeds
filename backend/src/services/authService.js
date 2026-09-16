import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { createHttpError } from '../utils/createHttpError.js';

const signToken = (userId) => {
  return jwt.sign({ id: userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
};

export const registerUser = async ({ name, email, password }) => {
  if (!name || !email || !password) {
    throw createHttpError(400, 'Name, email, and password are required');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw createHttpError(409, 'Email is already registered');
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({ name: name.trim(), email: normalizedEmail, password: hashedPassword });

  return {
    token: signToken(user._id),
    user
  };
};

export const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw createHttpError(400, 'Email and password are required');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');

  if (!user) {
    throw createHttpError(401, 'Invalid email or password');
  }

  const passwordMatches = await bcrypt.compare(password, user.password);

  if (!passwordMatches) {
    throw createHttpError(401, 'Invalid email or password');
  }

  user.password = undefined;

  return {
    token: signToken(user._id),
    user
  };
};

export const findUserForPasswordReset = async ({ email }) => {
  if (!email) {
    throw createHttpError(400, 'Email is required');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });

  if (!user) {
    throw createHttpError(404, 'No account found with that email');
  }

  return { email: user.email };
};

export const resetUserPassword = async ({ email, password }) => {
  if (!email || !password) {
    throw createHttpError(400, 'Email and new password are required');
  }

  if (password.length < 6) {
    throw createHttpError(400, 'Password must be at least 6 characters');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });

  if (!user) {
    throw createHttpError(404, 'No account found with that email');
  }

  user.password = await bcrypt.hash(password, 12);
  await user.save();

  return { message: 'Password updated successfully' };
};

