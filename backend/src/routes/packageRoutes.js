import { Router } from 'express';
import { getPackages, createPackage, updatePackage, deletePackage } from '../controllers/packageController.js';
import { verifyJWT, requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();
router.get('/', getPackages);
router.post('/', verifyJWT, requireAdmin, createPackage);
router.put('/:id', verifyJWT, requireAdmin, updatePackage);
router.delete('/:id', verifyJWT, requireAdmin, deletePackage);
export default router;