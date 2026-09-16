import express from 'express';
import {
	checkPasswordResetEmail,
	getMe,
	login,
	register,
	resetPassword
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', checkPasswordResetEmail);
router.post('/reset-password', resetPassword);
router.get('/me', protect, getMe);

export default router;

