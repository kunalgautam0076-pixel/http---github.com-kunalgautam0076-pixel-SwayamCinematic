import crypto from 'crypto';
import Booking from '../models/Booking.js';
import { razorpay } from '../config/razorpay.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendEmail } from '../config/mailer.js';
import { bookingConfirmationTemplate } from '../utils/emailTemplates.js';

export const createRazorpayOrder = asyncHandler(async (req, res) => {
  const { bookingId } = req.body;
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new AppError('Booking not found.', 404);

  const amountPaise = Math.round(booking.depositAmount * 100);
  const order = await razorpay.orders.create({
    amount: amountPaise,
    currency: 'INR',
    receipt: booking.bookingCode,
    notes: { bookingId: booking._id.toString(), client: booking.clientName },
  });

  booking.razorpayOrderId = order.id;
  await booking.save();

  res.json({
    success: true,
    order,
    keyId: process.env.RAZORPAY_KEY_ID,
  });
});

export const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expectedSignature !== razorpay_signature) {
    throw new AppError('Payment signature verification failed.', 400);
  }

  const booking = await Booking.findById(bookingId);
  if (!booking) throw new AppError('Booking not found.', 404);

  booking.depositPaid = booking.depositAmount;
  booking.paymentStatus =
    booking.depositPaid >= booking.totalAmount ? 'paid_in_full' : 'deposit_paid';
  booking.status = 'confirmed';
  booking.razorpayPaymentId = razorpay_payment_id;
  await booking.save();

  sendEmail({
    to: booking.clientEmail,
    subject: `Booking Confirmed — ${booking.bookingCode} | Swayam Cinematic`,
    html: bookingConfirmationTemplate(booking),
  }).catch(() => {});

  res.json({ success: true, booking });
});