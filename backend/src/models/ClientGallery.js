import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const galleryPhotoSchema = new mongoose.Schema({
  publicId: { type: String, required: true },
  watermarkedUrl: { type: String, required: true },
  originalUrl: { type: String, required: true },
  thumbnailUrl: { type: String, required: true },
  filename: { type: String, default: 'frame.jpg' },
  isFavorite: { type: Boolean, default: false },
  comments: [
    {
      author: { type: String, required: true },
      text: { type: String, required: true },
      createdAt: { type: Date, default: Date.now },
    },
  ],
});

const clientGallerySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, index: true },
    clientName: { type: String, required: true },
    clientEmail: { type: String, required: true, lowercase: true },
    eventDate: { type: Date },
    coverImage: { type: String },
    pinHash: { type: String, required: true, select: false },
    expiresAt: { type: Date },
    downloadUnlocked: { type: Boolean, default: false },
    selectionSubmitted: { type: Boolean, default: false },
    selectionSubmittedAt: { type: Date },
    photos: [galleryPhotoSchema],
  },
  { timestamps: true }
);

clientGallerySchema.methods.verifyPin = async function (pin) {
  return bcrypt.compare(String(pin), this.pinHash);
};

export default mongoose.model('ClientGallery', clientGallerySchema);