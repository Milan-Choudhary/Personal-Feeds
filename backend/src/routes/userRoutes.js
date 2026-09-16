import express from 'express';
import {
  getPreferences,
  getProfile,
  getStats,
  toggleFollow,
  updatePreferences,
  updateProfile,
  getBookmarkedArticles,
  getLikedArticles,
  toggleBookmark,
  toggleLike
} from '../controllers/userController.js';
import { listMyArticles } from '../controllers/articleController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = express.Router();

router.use(protect);

router.get('/profile', getProfile);
router.get('/stats', getStats);
router.put('/profile', updateProfile);
router.get('/preferences', getPreferences);
router.put('/preferences', updatePreferences);
router.get('/articles', listMyArticles);
router.get('/bookmarks', getBookmarkedArticles);
router.get('/likes', getLikedArticles);
router.post('/:id/follow', validateObjectId('id'), toggleFollow);
router.post('/articles/:id/bookmark', validateObjectId('id'), toggleBookmark);
router.post('/articles/:id/like', validateObjectId('id'), toggleLike);

export default router;

