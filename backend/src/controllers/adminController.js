import Booking from '../models/Booking.js';
import Inquiry from '../models/Inquiry.js';
import ClientGallery from '../models/ClientGallery.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAdminStats = asyncHandler(async (_req, res) => {
  const now = new Date();
  const [revenueAgg, upcomingShoots, pendingInquiries, activeGalleries, monthlyBookings] =
    await Promise.all([
      Booking.aggregate([
        { $match: { status: { $ne: 'cancelled' } } },
        { $group: { _id: null, totalRevenue: { $sum: '$depositPaid' }, projected: { $sum: '$totalAmount' } } },
      ]),
      Booking.countDocuments({ eventDate: { $gte: now }, status: { $in: ['pending', 'confirmed'] } }),
      Inquiry.countDocuments({ status: 'new' }),
      ClientGallery.countDocuments(),
      Booking.aggregate([
        {
          $group: {
            _id: { year: { $year: '$eventDate' }, month: { $month: '$eventDate' } },
            bookings: { $sum: 1 },
            revenue: { $sum: '$totalAmount' },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 12 },
      ]),
    ]);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  res.json({
    success: true,
    stats: {
      totalRevenue: revenueAgg[0]?.totalRevenue || 0,
      projectedRevenue: revenueAgg[0]?.projected || 0,
      upcomingShoots,
      pendingInquiries,
      activeGalleries,
      monthlyChart: monthlyBookings.map((m) => ({
        month: `${monthNames[m._id.month - 1]} ${String(m._id.year).slice(-2)}`,
        bookings: m.bookings,
        revenue: m.revenue,
      })),
    },
  });
});