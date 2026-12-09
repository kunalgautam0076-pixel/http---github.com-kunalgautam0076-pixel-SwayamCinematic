import { Router } from 'express';
import { getAdminStats } from '../controllers/adminController.js';
import { verifyJWT, requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();
router.get('/stats', verifyJWT, requireAdmin, getAdminStats);
export default router;