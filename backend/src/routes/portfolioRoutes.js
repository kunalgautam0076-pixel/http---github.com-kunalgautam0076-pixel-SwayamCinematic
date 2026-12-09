import { Router } from 'express';
import {
  getPortfolio,
  createPortfolioItems,
  updatePortfolioItem,
  deletePortfolioItem,
} from '../controllers/portfolioController.js';
import { verifyJWT, requireAdmin } from '../middleware/authMiddleware.js';
import { uploadImages } from '../middleware/uploadMiddleware.js';

const router = Router();
router.get('/', getPortfolio);
router.post('/', verifyJWT, requireAdmin, uploadImages.array('images', 20), createPortfolioItems);
router.put('/:id', verifyJWT, requireAdmin, updatePortfolioItem);
router.delete('/:id', verifyJWT, requireAdmin, deletePortfolioItem);
export default router;