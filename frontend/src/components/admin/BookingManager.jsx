import { useEffect, useState } from 'react';
import { CalendarOff } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { formatINR } from '../../utils/formatCurrency';

export default function BookingManager() {
  const [bookings, setBookings] = useState([]);
  const [blockDate, setBlockDate] = useState('');
  const [blockReason, setBlockReason] = useState('');

  const loadBookings = async () => {
    const { data } = await api.get('/bookings');
    setBookings(data.bookings || []);
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const updateStatus = async (id, updates) => {
    try {
      const { data } = await api.patch(`/bookings/${id}`, updates);
      setBookings((prev) => prev.map((b) => (b._id === id ? data.booking : b)));
      toast.success('Booking updated.');
    } catch {
      toast.error('Failed to update booking.');
    }
  };

  const handleBlockDate = async (e) => {
    e.preventDefault();
    if (!blockDate) return;
    try {
      await api.post('/bookings/block-date', { date: blockDate, reason: blockReason || 'Unavailable' });
      toast.success(`Blocked ${blockDate} on booking calendar.`);
      setBlockDate('');
      setBlockReason('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not block date.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Manual Date Blocker */}
      <form
        onSubmit={handleBlockDate}
        className="p-5 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xs flex flex-wrap items-end gap-4"
      >
        <div>
          <label className="block text-xs uppercase tracking-widest mb-1.5">Block Studio Date</label>
          <input
            type="date"
            required
            value={blockDate}
            onChange={(e) => setBlockDate(e.target.value)}
            className="min-h-[42px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs text-sm"
          />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs uppercase tracking-widest mb-1.5">Reason</label>
          <input
            type="text"
            placeholder="e.g., Outstation Destination Shoot"
            value={blockReason}
            onChange={(e) => setBlockReason(e.target.value)}
            className="w-full min-h-[42px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs text-sm"
          />
        </div>
        <button
          type="submit"
          className="min-h-[42px] px-5 bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-widest font-semibold flex items-center gap-2 rounded-xs"
        >
          <CalendarOff className="w-4 h-4" /> Block Date
        </button>
      </form>

      {/* Bookings Table */}
      <div className="overflow-x-auto bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border-light dark:border-border-dark text-xs uppercase tracking-widest text-muted-light dark:text-muted-dark">
            <tr>
              <th className="p-4">Code / Client</th>
              <th className="p-4">Date & Slot</th>
              <th className="p-4">Package</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
              <th className="p-4">Payment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-light dark:divide-border-dark">
            {bookings.map((b) => (
              <tr key={b._id}>
                <td className="p-4">
                  <p className="font-medium">{b.clientName}</p>
                  <p className="text-xs text-muted-light dark:text-muted-dark">
                    {b.bookingCode} • {b.clientPhone}
                  </p>
                </td>
                <td className="p-4">
                  <p>{new Date(b.eventDate).toDateString()}</p>
                  <p className="text-xs text-muted-light dark:text-muted-dark">{b.timeSlot}</p>
                </td>
                <td className="p-4">{b.packageName}</td>
                <td className="p-4">
                  <p>{formatINR(b.totalAmount)}</p>
                  <p className="text-xs text-muted-light dark:text-muted-dark">
                    Paid: {formatINR(b.depositPaid)}
                  </p>
                </td>
                <td className="p-4">
                  <select
                    value={b.status}
                    onChange={(e) => updateStatus(b._id, { status: e.target.value })}
                    className="px-2 py-1.5 text-xs bg-transparent border border-border-light dark:border-border-dark rounded-xs"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
                <td className="p-4">
                  <select
                    value={b.paymentStatus}
                    onChange={(e) =>
                      updateStatus(b._id, {
                        paymentStatus: e.target.value,
                        ...(e.target.value === 'paid_in_full' && { depositPaid: b.totalAmount }),
                      })
                    }
                    className="px-2 py-1.5 text-xs bg-transparent border border-border-light dark:border-border-dark rounded-xs"
                  >
                    <option value="pending">Pending</option>
                    <option value="deposit_paid">Deposit Paid</option>
                    <option value="paid_in_full">Paid in Full</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}