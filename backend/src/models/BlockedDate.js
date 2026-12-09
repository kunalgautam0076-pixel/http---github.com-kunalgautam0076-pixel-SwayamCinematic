import mongoose from 'mongoose';

const blockedDateSchema = new mongoose.Schema(
  {
    date: { type: Date, required: true, unique: true },
    reason: { type: String, default: 'Studio Unavailable' },
  },
  { timestamps: true }
);

export default mongoose.model('BlockedDate', blockedDateSchema);