import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    eventType: { type: String, default: 'General' },
    eventDate: { type: Date },
    message: { type: String, required: true },
    status: { type: String, enum: ['new', 'contacted', 'archived'], default: 'new' },
  },
  { timestamps: true }
);

export default mongoose.model('Inquiry', inquirySchema);