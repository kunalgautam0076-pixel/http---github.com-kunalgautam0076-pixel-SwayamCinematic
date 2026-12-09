import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Phone, Mail, Clock, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';

const inquirySchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(10, 'Phone number required'),
  eventType: z.string().min(2),
  message: z.string().min(10, 'Please share a few details about your shoot'),
});

export default function ContactPage() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(inquirySchema), defaultValues: { eventType: 'Wedding' } });

  const onSubmit = async (values) => {
    try {
      const { data } = await api.post('/inquiries', values);
      toast.success(data.message || 'Inquiry sent!');
      reset();
    } catch {
      toast.error('Failed to send inquiry.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-2 gap-14">
      <div className="space-y-6">
        <p className="text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400">Get in Touch</p>
        <h1 className="text-4xl sm:text-5xl">Let’s Create Something Timeless.</h1>
        <p className="text-muted-light dark:text-muted-dark">
          Have a custom wedding timeline, commercial brief, or destination inquiry? Reach out
          directly or message us on WhatsApp.
        </p>

        <div className="space-y-4 pt-4 text-sm">
          <a href="tel:8055378220" className="flex items-center gap-3 hover:text-gold-500">
            <Phone className="w-4 h-4 text-gold-500" /> +91 80553 78220
          </a>
          <a
            href="https://wa.me/918055378220"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 hover:text-gold-500"
          >
            <MessageCircle className="w-4 h-4 text-gold-500" /> Chat on WhatsApp
          </a>
          <p className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-gold-500" /> hello@swayamcinematic.com
          </p>
          <p className="flex items-center gap-3">
            <Clock className="w-4 h-4 text-gold-500" /> Tue – Sun: 10:00 AM – 7:00 PM IST
          </p>
        </div>

        <div className="pt-4">
          <iframe
            title="Studio Location"
            src="https://www.openstreetmap.org/export/embed.html?bbox=73.75%2C18.55%2C73.85%2C18.65&layer=mapnik"
            className="w-full h-56 border border-border-light dark:border-border-dark rounded-xs grayscale"
            loading="lazy"
          />
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark p-6 sm:p-8 rounded-xs space-y-5"
      >
        <div>
          <label className="block text-xs uppercase tracking-widest mb-1.5">Your Name</label>
          <input {...register('name')} className="w-full min-h-[44px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs" />
          {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-widest mb-1.5">Email</label>
            <input type="email" {...register('email')} className="w-full min-h-[44px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs" />
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest mb-1.5">Phone</label>
            <input {...register('phone')} className="w-full min-h-[44px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs" />
            {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>}
          </div>
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest mb-1.5">Shoot Type</label>
          <select {...register('eventType')} className="w-full min-h-[44px] px-3 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xs">
            <option>Wedding</option>
            <option>Portrait Session</option>
            <option>Commercial / Brand</option>
            <option>Event Coverage</option>
          </select>
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest mb-1.5">Message</label>
          <textarea rows={4} {...register('message')} className="w-full p-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs" />
          {errors.message && <p className="text-xs text-red-500 mt-1">{errors.message.message}</p>}
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-[48px] w-full bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-[0.2em] font-semibold"
        >
          {isSubmitting ? 'Sending...' : 'Send Inquiry'}
        </button>
      </form>
    </div>
  );
}