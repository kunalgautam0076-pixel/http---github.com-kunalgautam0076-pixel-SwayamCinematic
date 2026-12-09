import slugify from 'slugify';
import Testimonial from '../models/Testimonial.js';
import JournalPost from '../models/JournalPost.js';
import Inquiry from '../models/Inquiry.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getTestimonials = asyncHandler(async (_req, res) => {
  const testimonials = await Testimonial.find().sort({ createdAt: -1 });
  res.json({ success: true, testimonials });
});

export const createTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.create(req.body);
  res.status(201).json({ success: true, testimonial });
});

export const deleteTestimonial = asyncHandler(async (req, res) => {
  await Testimonial.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Testimonial deleted.' });
});

export const getJournalPosts = asyncHandler(async (_req, res) => {
  const posts = await JournalPost.find({ published: true }).sort({ createdAt: -1 });
  res.json({ success: true, posts });
});

export const getJournalPostBySlug = asyncHandler(async (req, res) => {
  const post = await JournalPost.findOne({ slug: req.params.slug });
  if (!post) throw new AppError('Article not found.', 404);
  res.json({ success: true, post });
});

export const createJournalPost = asyncHandler(async (req, res) => {
  const slug = slugify(req.body.title, { lower: true, strict: true });
  const post = await JournalPost.create({ ...req.body, slug });
  res.status(201).json({ success: true, post });
});

export const deleteJournalPost = asyncHandler(async (req, res) => {
  await JournalPost.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Post deleted.' });
});

export const createInquiry = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.create(req.body);
  res.status(201).json({ success: true, inquiry, message: 'Thank you! We will respond within 24 hours.' });
});

export const getInquiries = asyncHandler(async (_req, res) => {
  const inquiries = await Inquiry.find().sort({ createdAt: -1 });
  res.json({ success: true, inquiries });
});