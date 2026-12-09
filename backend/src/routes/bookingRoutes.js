import { Router } from 'express';
import {
  getAvailability,
  createBooking,
  getBookings,
  updateBooking,
  blockDate,
  unblockDate,
} from '../controllers/bookingController.js';
import { verifyJWT, requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();
router.get('/availability', getAvailability);
router.post('/', createBooking);
router.get('/', verifyJWT, getBookings);
router.patch('/:id', verifyJWT, requireAdmin, updateBooking);
router.post('/block-date', verifyJWT, requireAdmin, blockDate);
router.delete('/block-date/:id', verifyJWT, requireAdmin, unblockDate);
export default router;