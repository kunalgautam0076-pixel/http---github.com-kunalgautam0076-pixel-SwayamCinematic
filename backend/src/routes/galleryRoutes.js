import { Router } from 'express';
import {
  createClientGallery,
  uploadGalleryPhotos,
  listAdminGalleries,
  toggleGalleryDownload,
  verifyGalleryPin,
  toggleFavoritePhoto,
  addPhotoComment,
  submitSelection,
  downloadGalleryZip,
} from '../controllers/galleryController.js';
import { verifyJWT, requireAdmin } from '../middleware/authMiddleware.js';
import { uploadImages } from '../middleware/uploadMiddleware.js';
import { galleryPinLimiter } from '../middleware/rateLimitMiddleware.js';

const router = Router();
router.get('/admin/all', verifyJWT, requireAdmin, listAdminGalleries);
router.post('/admin', verifyJWT, requireAdmin, createClientGallery);
router.post('/admin/:id/photos', verifyJWT, requireAdmin, uploadImages.array('images', 20), uploadGalleryPhotos);
router.patch('/admin/:id/toggle-download', verifyJWT, requireAdmin, toggleGalleryDownload);

router.post('/:slug/verify', galleryPinLimiter, verifyGalleryPin);
router.patch('/:slug/favorite', toggleFavoritePhoto);
router.post('/:slug/comment', addPhotoComment);
router.post('/:slug/submit-selection', submitSelection);
router.get('/:slug/download-zip', downloadGalleryZip);
export default router;