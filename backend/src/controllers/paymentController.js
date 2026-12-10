import crypto from 'crypto';
import Booking from '../models/Booking.js';
import { razorpay, razorpayConfigured } from '../config/razorpay.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendEmail } from '../config/mailer.js';
import { bookingConfirmationTemplate } from '../utils/emailTemplates.js';

export const createRazorpayOrder = asyncHandler(async (req, res) => {
  const { bookingId } = req.body;
  if (!bookingId) throw new AppError('Booking ID is required.', 400);
  if (!razorpayConfigured) {
    throw new AppError('Razorpay is not configured on the server.', 503);
  }

  const booking = await Booking.findById(bookingId);
  if (!booking) throw new AppError('Booking not found.', 404);
  if (booking.status === 'cancelled') throw new AppError('This booking has been cancelled.', 409);
  if (booking.paymentStatus === 'paid_in_full') {
    throw new AppError('This booking is already paid.', 409);
  }

  if (booking.razorpayOrderId) {
    const existing = await razorpay.orders.fetch(booking.razorpayOrderId).catch(() => null);
    if (existing?.status === 'created') {
      res.json({
        success: true,
        order: existing,
        keyId: process.env.RAZORPAY_KEY_ID,
      });
      return;
    }
  }

  const amountPaise = Math.round(booking.depositAmount * 100);
  if (!Number.isFinite(amountPaise) || amountPaise < 100) {
    throw new AppError('The booking deposit is invalid.', 400);
  }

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

  if (!bookingId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw new AppError('Incomplete Razorpay payment response.', 400);
  }
  if (!razorpayConfigured) {
    throw new AppError('Razorpay is not configured on the server.', 503);
  }

  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const providedSignature = Buffer.from(String(razorpay_signature), 'hex');
  const calculatedSignature = Buffer.from(expectedSignature, 'hex');
  const signatureValid =
    providedSignature.length === calculatedSignature.length &&
    crypto.timingSafeEqual(providedSignature, calculatedSignature);

  if (!signatureValid) {
    throw new AppError('Payment signature verification failed.', 400);
  }

  const booking = await Booking.findById(bookingId);
  if (!booking) throw new AppError('Booking not found.', 404);
  if (booking.razorpayOrderId && booking.razorpayOrderId !== razorpay_order_id) {
    throw new AppError('Payment order does not match this booking.', 400);
  }

  const payment = await razorpay.payments.fetch(razorpay_payment_id).catch(() => null);
  if (
    !payment ||
    payment.order_id !== razorpay_order_id ||
    Number(payment.amount) !== Math.round(booking.depositAmount * 100) ||
    payment.status !== 'captured'
  ) {
    throw new AppError('Unable to verify the Razorpay payment capture.', 400);
  }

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