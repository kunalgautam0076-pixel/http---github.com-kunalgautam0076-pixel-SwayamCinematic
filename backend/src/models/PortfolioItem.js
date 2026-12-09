import mongoose from 'mongoose';

const portfolioItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['Weddings', 'Portraits', 'Editorial', 'Commercial', 'Events', 'Cinematography'],
      index: true,
    },
    imageUrl: { type: String, required: true },
    thumbnailUrl: { type: String, required: true },
    publicId: { type: String, required: true },
    width: { type: Number, default: 1200 },
    height: { type: Number, default: 1600 },
    tags: [{ type: String, trim: true }],
    featured: { type: Boolean, default: false, index: true },
    displayOrder: { type: Number, default: 0 },
    location: { type: String, trim: true },
    exif: {
      camera: { type: String, default: 'Sony A7R V' },
      lens: { type: String, default: '50mm f/1.2 GM' },
      aperture: { type: String, default: 'f/1.4' },
      shutterSpeed: { type: String, default: '1/500s' },
      iso: { type: String, default: 'ISO 200' },
    },
  },
  { timestamps: true }
);

portfolioItemSchema.index({ title: 'text', tags: 'text', location: 'text' });

export default mongoose.model('PortfolioItem', portfolioItemSchema);