import express from 'express';
import {
  createNewArticle,
  editArticle,
  listArticles,
  removeArticle,
  showArticle
} from '../controllers/articleController.js';
import { optionalAuth, protect } from '../middleware/authMiddleware.js';
import { validateObjectId } from '../middleware/validateObjectId.js';

const router = express.Router();

router.get('/', optionalAuth, listArticles);
router.get('/:id', optionalAuth, validateObjectId('id'), showArticle);
router.post('/', protect, createNewArticle);
router.put('/:id', protect, validateObjectId('id'), editArticle);
router.delete('/:id', protect, validateObjectId('id'), removeArticle);

export default router;
