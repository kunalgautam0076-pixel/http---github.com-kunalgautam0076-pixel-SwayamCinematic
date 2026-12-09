import bcrypt from 'bcryptjs';
import slugify from 'slugify';
import archiver from 'archiver';
import ClientGallery from '../models/ClientGallery.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  uploadBufferToCloudinary,
  buildWatermarkedUrl,
  buildThumbnailUrl,
} from '../config/cloudinary.js';
import { sendEmail } from '../config/mailer.js';
import { galleryReadyTemplate } from '../utils/emailTemplates.js';

export const createClientGallery = asyncHandler(async (req, res) => {
  const { title, clientName, clientEmail, eventDate, pin, expiresAt } = req.body;
  if (!title || !clientName || !clientEmail || !pin) {
    throw new AppError('Title, client name, email, and PIN are required.', 400);
  }

  const slug = `${slugify(title, { lower: true, strict: true })}-${Date.now().toString().slice(-4)}`;
  const pinHash = await bcrypt.hash(String(pin), 10);

  const gallery = await ClientGallery.create({
    title,
    slug,
    clientName,
    clientEmail,
    eventDate,
    pinHash,
    expiresAt,
  });

  sendEmail({
    to: clientEmail,
    subject: `Your Proof Gallery is Ready: ${title} | Swayam Cinematic`,
    html: galleryReadyTemplate({ clientName, title, slug, pin }),
  }).catch(() => {});

  res.status(201).json({ success: true, gallery });
});

export const uploadGalleryPhotos = asyncHandler(async (req, res) => {
  const gallery = await ClientGallery.findById(req.params.id);
  if (!gallery) throw new AppError('Gallery not found.', 404);
  if (!req.files?.length) throw new AppError('No photos uploaded.', 400);

  for (const file of req.files) {
    const uploaded = await uploadBufferToCloudinary(
      file.buffer,
      `swayam-cinematic/galleries/${gallery.slug}`
    );
    gallery.photos.push({
      publicId: uploaded.public_id,
      originalUrl: uploaded.secure_url,
      watermarkedUrl: buildWatermarkedUrl(uploaded.public_id),
      thumbnailUrl: buildThumbnailUrl(uploaded.public_id),
      filename: file.originalname,
    });
  }

  if (!gallery.coverImage && gallery.photos.length) {
    gallery.coverImage = gallery.photos[0].thumbnailUrl;
  }

  await gallery.save();
  res.json({ success: true, gallery });
});

export const listAdminGalleries = asyncHandler(async (_req, res) => {
  const galleries = await ClientGallery.find().sort({ createdAt: -1 });
  res.json({ success: true, galleries });
});

export const toggleGalleryDownload = asyncHandler(async (req, res) => {
  const gallery = await ClientGallery.findById(req.params.id);
  if (!gallery) throw new AppError('Gallery not found.', 404);
  gallery.downloadUnlocked = !gallery.downloadUnlocked;
  await gallery.save();
  res.json({ success: true, downloadUnlocked: gallery.downloadUnlocked });
});

export const verifyGalleryPin = asyncHandler(async (req, res) => {
  const { pin } = req.body;
  const gallery = await ClientGallery.findOne({ slug: req.params.slug }).select('+pinHash');
  if (!gallery) throw new AppError('Gallery not found.', 404);

  if (gallery.expiresAt && new Date(gallery.expiresAt) < new Date()) {
    throw new AppError('This gallery link has expired.', 410);
  }

  const isMatch = await gallery.verifyPin(pin);
  if (!isMatch) throw new AppError('Incorrect gallery PIN.', 401);

  const sanitizedPhotos = gallery.photos.map((p) => ({
    _id: p._id,
    filename: p.filename,
    thumbnailUrl: p.thumbnailUrl,
    displayUrl: gallery.downloadUnlocked ? p.originalUrl : p.watermarkedUrl,
    downloadUrl: gallery.downloadUnlocked ? p.originalUrl : null,
    isFavorite: p.isFavorite,
    comments: p.comments,
  }));

  res.json({
    success: true,
    gallery: {
      id: gallery._id,
      title: gallery.title,
      slug: gallery.slug,
      clientName: gallery.clientName,
      eventDate: gallery.eventDate,
      downloadUnlocked: gallery.downloadUnlocked,
      selectionSubmitted: gallery.selectionSubmitted,
      photos: sanitizedPhotos,
    },
  });
});

export const toggleFavoritePhoto = asyncHandler(async (req, res) => {
  const { photoId } = req.body;
  const gallery = await ClientGallery.findOne({ slug: req.params.slug });
  if (!gallery) throw new AppError('Gallery not found.', 404);

  const photo = gallery.photos.id(photoId);
  if (!photo) throw new AppError('Photo not found.', 404);

  photo.isFavorite = !photo.isFavorite;
  await gallery.save();
  res.json({ success: true, photoId, isFavorite: photo.isFavorite });
});

export const addPhotoComment = asyncHandler(async (req, res) => {
  const { photoId, author, text } = req.body;
  if (!text?.trim()) throw new AppError('Comment text is required.', 400);

  const gallery = await ClientGallery.findOne({ slug: req.params.slug });
  if (!gallery) throw new AppError('Gallery not found.', 404);

  const photo = gallery.photos.id(photoId);
  if (!photo) throw new AppError('Photo not found.', 404);

  photo.comments.push({ author: author || gallery.clientName, text: text.trim() });
  await gallery.save();
  res.status(201).json({ success: true, comments: photo.comments });
});

export const submitSelection = asyncHandler(async (req, res) => {
  const gallery = await ClientGallery.findOne({ slug: req.params.slug });
  if (!gallery) throw new AppError('Gallery not found.', 404);

  gallery.selectionSubmitted = true;
  gallery.selectionSubmittedAt = new Date();
  await gallery.save();
  res.json({ success: true, message: 'Your final selection has been sent to Swayam Cinematic.' });
});

export const downloadGalleryZip = asyncHandler(async (req, res) => {
  const gallery = await ClientGallery.findOne({ slug: req.params.slug });
  if (!gallery) throw new AppError('Gallery not found.', 404);
  if (!gallery.downloadUnlocked) {
    throw new AppError('High-res downloads unlock after final invoice settlement.', 403);
  }

  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="${gallery.slug}-finals.zip"`);

  const archive = archiver('zip', { zlib: { level: 6 } });
  archive.pipe(res);

  for (const [idx, photo] of gallery.photos.entries()) {
    const response = await fetch(photo.originalUrl);
    if (response.ok) {
      const arrayBuffer = await response.arrayBuffer();
      archive.append(Buffer.from(arrayBuffer), {
        name: photo.filename || `swayam-cinematic-${idx + 1}.jpg`,
      });
    }
  }
  await archive.finalize();
});