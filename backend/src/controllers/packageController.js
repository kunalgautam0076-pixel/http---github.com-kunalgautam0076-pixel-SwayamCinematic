import Package from '../models/Package.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getPackages = asyncHandler(async (req, res) => {
  const filter = req.query.all === 'true' ? {} : { active: true };
  if (req.query.category && req.query.category !== 'All') {
    filter.category = req.query.category;
  }
  const packages = await Package.find(filter).sort({ price: 1 });
  res.json({ success: true, packages });
});

export const createPackage = asyncHandler(async (req, res) => {
  const pkg = await Package.create(req.body);
  res.status(201).json({ success: true, package: pkg });
});

export const updatePackage = asyncHandler(async (req, res) => {
  const pkg = await Package.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!pkg) throw new AppError('Package not found.', 404);
  res.json({ success: true, package: pkg });
});

export const deletePackage = asyncHandler(async (req, res) => {
  const pkg = await Package.findByIdAndDelete(req.params.id);
  if (!pkg) throw new AppError('Package not found.', 404);
  res.json({ success: true, message: 'Package deleted.' });
});