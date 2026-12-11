import PortfolioItem from '../models/PortfolioItem.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  uploadBufferToCloudinary,
  buildThumbnailUrl,
  deleteFromCloudinary,
} from '../config/cloudinary.js';

export const getPortfolio = asyncHandler(async (req, res) => {
  const { category, search, featured, page = 1, limit = 16 } = req.query;
  const query = {};

  if (category && category !== 'All') query.category = category;
  if (featured === 'true') query.featured = true;
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } },
      { location: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    PortfolioItem.find(query)
      .sort({ displayOrder: 1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean(),
    PortfolioItem.countDocuments(query),
  ]);

  res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  res.json({
    success: true,
    items,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    },
  });
});

export const createPortfolioItems = asyncHandler(async (req, res) => {
  const files = req.files?.length ? req.files : req.file ? [req.file] : [];
  if (!files.length) throw new AppError('Please upload at least one image.', 400);

  const { title, category, location, featured, tags, camera, lens, aperture, shutterSpeed, iso } =
    req.body;
  const parsedTags = tags
    ? String(tags)
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  const createdItems = [];
  for (const [idx, file] of files.entries()) {
    const uploaded = await uploadBufferToCloudinary(file.buffer, 'swayam-cinematic/portfolio');
    const item = await PortfolioItem.create({
      title: files.length > 1 ? `${title || 'Editorial Frame'} #${idx + 1}` : title || 'Untitled',
      category: category || 'Weddings',
      location: location || '',
      featured: featured === 'true' || featured === true,
      tags: parsedTags,
      imageUrl: uploaded.secure_url,
      thumbnailUrl: buildThumbnailUrl(uploaded.public_id),
      publicId: uploaded.public_id,
      width: uploaded.width,
      height: uploaded.height,
      exif: {
        camera: camera || 'Sony A7R V',
        lens: lens || '50mm f/1.2 GM',
        aperture: aperture || 'f/1.4',
        shutterSpeed: shutterSpeed || '1/500s',
        iso: iso || 'ISO 200',
      },
    });
    createdItems.push(item);
  }

  res.status(201).json({ success: true, items: createdItems });
});

export const updatePortfolioItem = asyncHandler(async (req, res) => {
  const item = await PortfolioItem.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) throw new AppError('Portfolio item not found.', 404);
  res.json({ success: true, item });
});

export const deletePortfolioItem = asyncHandler(async (req, res) => {
  const item = await PortfolioItem.findById(req.params.id);
  if (!item) throw new AppError('Portfolio item not found.', 404);

  if (item.publicId && !item.publicId.startsWith('seed_')) {
    await deleteFromCloudinary(item.publicId);
  }
  await item.deleteOne();
  res.json({ success: true, message: 'Portfolio item deleted.' });
});