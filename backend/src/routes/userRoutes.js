import express from 'express';
import {
  getPreferences,
  getProfile,
  updatePreferences,
  updateProfile
} from '../controllers/userController.js';
import { listMyArticles } from '../controllers/articleController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/preferences', getPreferences);
router.put('/preferences', updatePreferences);
router.get('/articles', listMyArticles);

export default router;

