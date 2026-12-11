import { Router } from 'express';
import { register, login, refresh, logout, getMe } from '../controllers/authController.js';
import { optionalVerifyJWT } from '../middleware/authMiddleware.js';
import { authLimiter } from '../middleware/rateLimitMiddleware.js';

const router = Router();
router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', optionalVerifyJWT, getMe);
export default router;