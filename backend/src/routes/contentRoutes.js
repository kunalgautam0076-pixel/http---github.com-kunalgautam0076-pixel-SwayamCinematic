import { Router } from 'express';
import {
  getTestimonials,
  createTestimonial,
  deleteTestimonial,
  getJournalPosts,
  getJournalPostBySlug,
  createJournalPost,
  deleteJournalPost,
  createInquiry,
  getInquiries,
} from '../controllers/contentController.js';
import { verifyJWT, requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();
router.get('/testimonials', getTestimonials);
router.post('/testimonials', verifyJWT, requireAdmin, createTestimonial);
router.delete('/testimonials/:id', verifyJWT, requireAdmin, deleteTestimonial);

router.get('/journal', getJournalPosts);
router.get('/journal/:slug', getJournalPostBySlug);
router.post('/journal', verifyJWT, requireAdmin, createJournalPost);
router.delete('/journal/:id', verifyJWT, requireAdmin, deleteJournalPost);

router.post('/inquiries', createInquiry);
router.get('/inquiries', verifyJWT, requireAdmin, getInquiries);
export default router;