import mongoose from 'mongoose';

const packageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    tier: { type: String, enum: ['Essential', 'Signature', 'Luxury', 'Custom'], default: 'Signature' },
    category: {
      type: String,
      enum: ['Weddings', 'Portraits', 'Commercial', 'Events', 'All'],
      default: 'Weddings',
    },
    price: { type: Number, required: true, min: 0 },
    depositPercentage: { type: Number, default: 30, min: 10, max: 100 },
    durationHours: { type: Number, required: true },
    deliverables: [{ type: String, required: true }],
    popular: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    description: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Package', packageSchema);