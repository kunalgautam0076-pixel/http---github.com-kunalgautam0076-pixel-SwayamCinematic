import crypto from 'crypto';
import Booking from '../models/Booking.js';
import BlockedDate from '../models/BlockedDate.js';
import Package from '../models/Package.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendEmail } from '../config/mailer.js';
import { bookingConfirmationTemplate } from '../utils/emailTemplates.js';

export const getAvailability = asyncHandler(async (_req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [bookings, blocked] = await Promise.all([
    Booking.find({
      eventDate: { $gte: today },
      status: { $in: ['pending', 'confirmed'] },
    }).select('eventDate timeSlot'),
    BlockedDate.find({ date: { $gte: today } }).select('date reason'),
  ]);

  const unavailableDates = [
    ...bookings.map((b) => ({
      date: b.eventDate.toISOString().split('T')[0],
      timeSlot: b.timeSlot,
      type: 'booked',
    })),
    ...blocked.map((d) => ({
      date: d.date.toISOString().split('T')[0],
      timeSlot: 'Full Day',
      type: 'blocked',
      reason: d.reason,
    })),
  ];

  res.json({ success: true, unavailableDates });
});

export const createBooking = asyncHandler(async (req, res) => {
  const {
    packageId,
    packageName,
    category,
    addons = [],
    eventDate,
    timeSlot,
    clientName,
    clientEmail,
    clientPhone,
    location,
    notes,
  } = req.body;

  const targetDate = new Date(eventDate);
  const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
  const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

  const isBlocked = await BlockedDate.findOne({ date: { $gte: startOfDay, $lte: endOfDay } });
  if (isBlocked) throw new AppError('Selected date is unavailable.', 409);

  const conflict = await Booking.findOne({
    eventDate: { $gte: startOfDay, $lte: endOfDay },
    status: { $in: ['pending', 'confirmed'] },
    $or: [{ timeSlot: 'Full Day' }, { timeSlot }],
  });
  if (conflict) throw new AppError('That date and time slot is already booked.', 409);

  let basePrice = 25000;
  let depositPct = 30;
  let resolvedName = packageName || 'Custom Session';

  if (packageId) {
    const pkg = await Package.findById(packageId);
    if (!pkg) throw new AppError('Selected package not found.', 404);
    basePrice = pkg.price;
    depositPct = pkg.depositPercentage;
    resolvedName = pkg.name;
  }

  const addonsTotal = addons.reduce((sum, a) => sum + Number(a.price || 0), 0);
  const totalAmount = basePrice + addonsTotal;
  const depositAmount = Math.round((totalAmount * depositPct) / 100);
  const bookingCode = `SC-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  const booking = await Booking.create({
    bookingCode,
    user: req.user?._id,
    package: packageId || undefined,
    packageName: resolvedName,
    category,
    addons,
    eventDate: startOfDay,
    timeSlot,
    clientName,
    clientEmail,
    clientPhone,
    location,
    notes,
    totalAmount,
    depositAmount,
  });

  res.status(201).json({ success: true, booking });
});

export const getBookings = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { clientEmail: req.user.email };
  const bookings = await Booking.find(filter).sort({ eventDate: 1 });
  res.json({ success: true, bookings });
});

export const updateBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!booking) throw new AppError('Booking not found.', 404);

  if (req.body.status === 'confirmed') {
    sendEmail({
      to: booking.clientEmail,
      subject: `Booking Confirmed — ${booking.bookingCode} | Swayam Cinematic`,
      html: bookingConfirmationTemplate(booking),
    }).catch(() => {});
  }

  res.json({ success: true, booking });
});

export const blockDate = asyncHandler(async (req, res) => {
  const { date, reason } = req.body;
  const blocked = await BlockedDate.create({ date: new Date(date), reason });
  res.status(201).json({ success: true, blocked });
});

export const unblockDate = asyncHandler(async (req, res) => {
  await BlockedDate.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Date unblocked.' });
});