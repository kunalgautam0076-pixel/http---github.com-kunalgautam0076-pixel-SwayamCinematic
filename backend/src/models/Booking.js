import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, unique: true, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    package: { type: mongoose.Schema.Types.ObjectId, ref: 'Package' },
    packageName: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ['Weddings', 'Portraits', 'Editorial', 'Commercial', 'Events'],
    },
    addons: [
      {
        name: String,
        price: Number,
      },
    ],
    eventDate: { type: Date, required: true, index: true },
    timeSlot: {
      type: String,
      required: true,
      enum: ['Morning (07:00 - 12:00)', 'Afternoon (12:30 - 17:30)', 'Evening (18:00 - 23:00)', 'Full Day'],
    },
    clientName: { type: String, required: true, trim: true },
    clientEmail: { type: String, required: true, lowercase: true, trim: true },
    clientPhone: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    notes: { type: String, trim: true },
    totalAmount: { type: Number, required: true },
    depositAmount: { type: Number, required: true },
    depositPaid: { type: Number, default: 0 },
    paymentStatus: {
      type: String,
      enum: ['pending', 'deposit_paid', 'paid_in_full', 'refunded'],
      default: 'pending',
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending',
    },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('Booking', bookingSchema);