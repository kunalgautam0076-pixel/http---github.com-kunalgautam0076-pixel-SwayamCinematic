import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Calendar, CreditCard, ShieldCheck, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { AVAILABLE_ADDONS, useBookingCart } from '../context/BookingCartContext';
import { formatINR } from '../utils/formatCurrency';

const CATEGORIES = ['Weddings', 'Portraits', 'Editorial', 'Commercial', 'Events'];
const TIME_SLOTS = [
  'Morning (07:00 - 12:00)',
  'Afternoon (12:30 - 17:30)',
  'Evening (18:00 - 23:00)',
  'Full Day',
];

const loadRazorpay = () => new Promise((resolve, reject) => {
  if (window.Razorpay) {
    resolve(window.Razorpay);
    return;
  }

  const existing = document.querySelector('script[data-razorpay-sdk]');
  if (existing) {
    existing.addEventListener('load', () => resolve(window.Razorpay), { once: true });
    existing.addEventListener('error', () => reject(new Error('Razorpay checkout failed to load')), { once: true });
    return;
  }

  const script = document.createElement('script');
  script.src = 'https://checkout.razorpay.com/v1/checkout.js';
  script.async = true;
  script.dataset.razorpaySdk = 'true';
  script.onload = () => resolve(window.Razorpay);
  script.onerror = () => reject(new Error('Razorpay checkout failed to load'));
  document.head.appendChild(script);
});

const clientSchema = z.object({
  clientName: z.string().min(2, 'Full name is required'),
  clientEmail: z.string().email('Valid email is required'),
  clientPhone: z.string().min(10, 'Valid 10-digit phone number is required'),
  location: z.string().min(3, 'Shoot venue or city is required'),
  notes: z.string().optional(),
});

export default function BookingPage() {
  const [step, setStep] = useState(1);
  const [packages, setPackages] = useState([]);
  const [category, setCategory] = useState('Weddings');
  const [unavailable, setUnavailable] = useState([]);
  const [eventDate, setEventDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('Full Day');
  const [clientDetails, setClientDetails] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [pendingBooking, setPendingBooking] = useState(null);

  const {
    selectedPackage,
    setSelectedPackage,
    selectedAddons,
    toggleAddon,
    estimatedTotal,
    depositAmount,
    resetCart,
  } = useBookingCart();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(clientSchema) });

  useEffect(() => {
    api.get('/packages').then(({ data }) => {
      const list = data.packages || [];
      setPackages(list);
      if (!selectedPackage && list.length) setSelectedPackage(list[0]);
    });
    api.get('/bookings/availability').then(({ data }) => {
      setUnavailable(data.unavailableDates || []);
    });
  }, []);

  const isDateBlocked = (dateStr) =>
    unavailable.some((u) => u.date === dateStr && (u.timeSlot === 'Full Day' || u.type === 'blocked'));

  const isSlotTaken = (slot) =>
    unavailable.some(
      (u) => u.date === eventDate && (u.timeSlot === 'Full Day' || u.timeSlot === slot)
    );

  const onClientSubmit = (data) => {
    setClientDetails(data);
    setStep(4);
  };

  const handleConfirmAndPay = async () => {
    if (!selectedPackage) {
      toast.error('Please select a package before continuing.');
      setStep(1);
      return;
    }
    if (!eventDate) {
      toast.error('Please select a date and time.');
      setStep(2);
      return;
    }
    if (!clientDetails) {
      toast.error('Please complete your client details.');
      setStep(3);
      return;
    }
    setSubmitting(true);
    try {
      let booking = pendingBooking;
      if (!booking) {
        const { data: bookingRes } = await api.post('/bookings', {
          packageId: selectedPackage._id,
          packageName: selectedPackage.name,
          category,
          addons: selectedAddons.map(({ name, price }) => ({ name, price })),
          eventDate,
          timeSlot,
          ...clientDetails,
        });
        booking = bookingRes.booking;
        setPendingBooking(booking);
      }

      try {
        const Razorpay = await loadRazorpay();
        const { data: orderRes } = await api.post('/payments/create-order', {
          bookingId: booking._id,
        });

        const rzp = new Razorpay({
          key: orderRes.keyId,
          amount: orderRes.order.amount,
          currency: 'INR',
          name: 'Swayam Cinematic',
          description: `${booking.packageName} Deposit`,
          order_id: orderRes.order.id,
          prefill: {
            name: booking.clientName,
            email: booking.clientEmail,
            contact: booking.clientPhone,
          },
          theme: { color: '#C6A87C' },
          retry: { enabled: true, max_count: 2 },
          handler: async (response) => {
            try {
              setSubmitting(true);
              const { data: verifyRes } = await api.post('/payments/verify', {
                bookingId: booking._id,
                ...response,
              });
              setConfirmedBooking(verifyRes.booking);
              setPendingBooking(null);
              resetCart();
              toast.success('Deposit paid and booking confirmed!');
            } catch (verifyError) {
              toast.error(verifyError.response?.data?.message || 'Payment verification failed.');
            } finally {
              setSubmitting(false);
            }
          },
          modal: {
            ondismiss: () => {
              setSubmitting(false);
              toast('Payment not completed. Your booking date is still available.', {
                icon: 'i',
              });
            },
          },
        });

        rzp.on('payment.failed', (response) => {
          setSubmitting(false);
          toast.error(
            response?.error?.description ||
            'Payment failed. Please try again or use another payment method.'
          );
        });

        rzp.open();
      } catch (paymentError) {
        toast.error(paymentError.response?.data?.message || paymentError.message || 'Unable to start payment.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to complete booking.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-6">
        <CheckCircle2 className="w-14 h-14 text-gold-500 mx-auto" />
        <h1 className="text-4xl font-serif">Booking Reserved</h1>
        <p className="text-muted-light dark:text-muted-dark">
          Reference <strong>{confirmedBooking.bookingCode}</strong> has been sent to{' '}
          <strong>{confirmedBooking.clientEmail}</strong>.
        </p>
        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark p-6 text-left text-sm space-y-2 rounded-xs">
          <p><strong>Package:</strong> {confirmedBooking.packageName}</p>
          <p><strong>Date:</strong> {new Date(confirmedBooking.eventDate).toDateString()} ({confirmedBooking.timeSlot})</p>
          <p><strong>Location:</strong> {confirmedBooking.location}</p>
          <p><strong>Total:</strong> {formatINR(confirmedBooking.totalAmount)}</p>
          <p><strong>Deposit Due / Paid:</strong> {formatINR(confirmedBooking.depositAmount)}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="mb-10">
        <p className="text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400">Reservation</p>
        <h1 className="text-4xl sm:text-5xl mt-1">Book Your Session</h1>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-4 gap-2 mb-10">
        {['1. Service', '2. Date & Time', '3. Details', '4. Checkout'].map((label, idx) => (
          <div
            key={label}
            className={`pb-2 border-b-2 text-xs uppercase tracking-widest ${
              step >= idx + 1
                ? 'border-gold-500 text-ink-light dark:text-ink-dark font-semibold'
                : 'border-border-light dark:border-border-dark text-muted-light dark:text-muted-dark'
            }`}
          >
            {label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
        <div className="lg:col-span-2 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark p-6 sm:p-8 rounded-xs">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 18, filter: 'blur(5px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: -18, filter: 'blur(5px)' }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            >
          {/* STEP 1: Service & Add-ons */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs uppercase tracking-widest mb-3">Shoot Category</label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCategory(c)}
                      className={`min-h-[40px] px-4 text-xs uppercase tracking-widest rounded-xs border ${
                        category === c
                          ? 'border-gold-500 bg-gold-500/15 font-semibold'
                          : 'border-border-light dark:border-border-dark'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest mb-3">Select Package</label>
                <div className="space-y-3">
                  {packages.map((pkg) => (
                    <button
                      key={pkg._id}
                      type="button"
                      onClick={() => setSelectedPackage(pkg)}
                      className={`w-full p-4 border text-left flex justify-between items-center rounded-xs ${
                        selectedPackage?._id === pkg._id
                          ? 'border-gold-500 bg-gold-500/10'
                          : 'border-border-light dark:border-border-dark'
                      }`}
                    >
                      <div>
                        <p className="font-medium">{pkg.name}</p>
                        <p className="text-xs text-muted-light dark:text-muted-dark">{pkg.durationHours} hrs • {pkg.tier}</p>
                      </div>
                      <span className="font-serif text-lg">{formatINR(pkg.price)}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest mb-3">Optional Add-ons</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {AVAILABLE_ADDONS.map((addon) => {
                    const active = selectedAddons.some((a) => a.id === addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon)}
                        className={`p-3 border text-left flex items-center justify-between text-sm rounded-xs ${
                          active ? 'border-gold-500 bg-gold-500/10' : 'border-border-light dark:border-border-dark'
                        }`}
                      >
                        <span>{addon.name} (+{formatINR(addon.price)})</span>
                        {active && <Check className="w-4 h-4 text-gold-500" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[48px] px-8 bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-widest font-semibold"
              >
                Next: Choose Date
              </button>
            </div>
          )}

          {/* STEP 2: Date & Time */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs uppercase tracking-widest mb-2">
                  Select Shoot Date
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={eventDate}
                  onChange={(e) => {
                    if (isDateBlocked(e.target.value)) {
                      toast.error('That date is fully booked or unavailable.');
                      return;
                    }
                    setEventDate(e.target.value);
                  }}
                  className="w-full min-h-[48px] px-4 bg-transparent border border-border-light dark:border-border-dark rounded-xs"
                />
                {unavailable.length > 0 && (
                  <p className="text-xs text-muted-light dark:text-muted-dark mt-2">
                    Synced live with Swayam Cinematic studio calendar.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest mb-3">Time Slot</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {TIME_SLOTS.map((slot) => {
                    const disabled = eventDate && isSlotTaken(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={disabled}
                        onClick={() => setTimeSlot(slot)}
                        className={`min-h-[48px] px-4 border text-sm rounded-xs text-left ${
                          disabled
                            ? 'opacity-40 cursor-not-allowed line-through'
                            : timeSlot === slot
                              ? 'border-gold-500 bg-gold-500/10 font-medium'
                              : 'border-border-light dark:border-border-dark'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(1)} className="min-h-[48px] px-6 border border-border-light dark:border-border-dark text-xs uppercase tracking-widest">
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!eventDate) return toast.error('Please select a date.');
                    setStep(3);
                  }}
                  className="min-h-[48px] px-8 bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-widest font-semibold"
                >
                  Next: Your Details
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Client Details */}
          {step === 3 && (
            <form onSubmit={handleSubmit(onClientSubmit)} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-widest mb-1.5">Full Name</label>
                  <input {...register('clientName')} className="w-full min-h-[44px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs" />
                  {errors.clientName && <p className="text-xs text-red-500 mt-1">{errors.clientName.message}</p>}
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-widest mb-1.5">Phone / WhatsApp</label>
                  <input {...register('clientPhone')} className="w-full min-h-[44px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs" />
                  {errors.clientPhone && <p className="text-xs text-red-500 mt-1">{errors.clientPhone.message}</p>}
                </div>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest mb-1.5">Email Address</label>
                <input type="email" {...register('clientEmail')} className="w-full min-h-[44px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs" />
                {errors.clientEmail && <p className="text-xs text-red-500 mt-1">{errors.clientEmail.message}</p>}
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest mb-1.5">Shoot Venue / City</label>
                <input {...register('location')} placeholder="e.g., Taj West End, Pune" className="w-full min-h-[44px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs" />
                {errors.location && <p className="text-xs text-red-500 mt-1">{errors.location.message}</p>}
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest mb-1.5">Creative Notes (Optional)</label>
                <textarea rows={3} {...register('notes')} className="w-full p-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs" />
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(2)} className="min-h-[48px] px-6 border border-border-light dark:border-border-dark text-xs uppercase tracking-widest">
                  Back
                </button>
                <button type="submit" className="min-h-[48px] px-8 bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-widest font-semibold">
                  Review & Pay Deposit
                </button>
              </div>
            </form>
          )}

          {/* STEP 4: Payment & Confirmation */}
          {step === 4 && clientDetails && (
            <div className="space-y-6">
              <h2 className="text-2xl font-serif">Confirm & Pay Retainer</h2>
              <div className="text-sm space-y-2 border-y border-border-light dark:border-border-dark py-4">
                <p><strong>Client:</strong> {clientDetails.clientName} ({clientDetails.clientPhone})</p>
                <p><strong>Date & Slot:</strong> {eventDate} • {timeSlot}</p>
                <p><strong>Location:</strong> {clientDetails.location}</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-light dark:text-muted-dark">
                <ShieldCheck className="w-4 h-4 text-gold-500" />
                Secured via Razorpay 256-bit encrypted checkout.
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(3)} className="min-h-[48px] px-6 border border-border-light dark:border-border-dark text-xs uppercase tracking-widest">
                  Back
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmAndPay}
                  className="min-h-[48px] px-8 bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-widest font-semibold flex items-center gap-2"
                >
                  <CreditCard className="w-4 h-4" />
                  {submitting ? 'Processing...' : `Pay Deposit (${formatINR(depositAmount)})`}
                </button>
              </div>
            </div>
          )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Side-by-side Booking Summary */}
        <aside className="bg-subtle-light dark:bg-subtle-dark p-6 rounded-xs space-y-4 lg:sticky lg:top-28">
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-gold-600 dark:text-gold-400">
            <Calendar className="w-4 h-4" /> Booking Summary
          </div>
          <div className="space-y-2 text-sm border-b border-border-light dark:border-border-dark pb-4">
            <div className="flex justify-between">
              <span>{selectedPackage?.name || 'Select a package'}</span>
              <span>{formatINR(selectedPackage?.price || 0)}</span>
            </div>
            {selectedAddons.map((a) => (
              <div key={a.id} className="flex justify-between text-muted-light dark:text-muted-dark">
                <span>{a.name}</span>
                <span>+{formatINR(a.price)}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between font-medium">
            <span>Total</span>
            <span className="font-serif text-xl">{formatINR(estimatedTotal)}</span>
          </div>
          <div className="flex justify-between text-sm text-gold-600 dark:text-gold-400 font-semibold">
            <span>Due Today (30% Deposit)</span>
            <span>{formatINR(depositAmount)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}