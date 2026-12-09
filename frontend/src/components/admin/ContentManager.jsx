import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { formatINR } from '../../utils/formatCurrency';

export default function ContentManager() {
  const [packages, setPackages] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [newTestimonial, setNewTestimonial] = useState({
    clientName: '',
    eventType: 'Wedding',
    rating: 5,
    quote: '',
  });

  const loadAll = async () => {
    const [pkgRes, testRes, inqRes] = await Promise.all([
      api.get('/packages?all=true'),
      api.get('/content/testimonials'),
      api.get('/inquiries'),
    ]);
    setPackages(pkgRes.data.packages || []);
    setTestimonials(testRes.data.testimonials || []);
    setInquiries(inqRes.data.inquiries || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addTestimonial = async (e) => {
    e.preventDefault();
    await api.post('/content/testimonials', newTestimonial);
    toast.success('Testimonial added.');
    setNewTestimonial({ clientName: '', eventType: 'Wedding', rating: 5, quote: '' });
    loadAll();
  };

  const deleteTestimonial = async (id) => {
    await api.delete(`/content/testimonials/${id}`);
    setTestimonials((prev) => prev.filter((t) => t._id !== id));
  };

  const deletePackage = async (id) => {
    await api.delete(`/packages/${id}`);
    setPackages((prev) => prev.filter((p) => p._id !== id));
    toast.success('Package removed.');
  };

  return (
    <div className="space-y-10">
      {/* Packages List */}
      <section className="space-y-4">
        <h3 className="text-xl font-serif">Service Packages ({packages.length})</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {packages.map((p) => (
            <div
              key={p._id}
              className="p-5 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xs flex justify-between items-start"
            >
              <div>
                <p className="font-medium">{p.name}</p>
                <p className="text-sm text-gold-600 dark:text-gold-400">{formatINR(p.price)}</p>
                <p className="text-xs text-muted-light dark:text-muted-dark mt-1">
                  {p.tier} • {p.durationHours} hrs
                </p>
              </div>
              <button onClick={() => deletePackage(p._id)} className="text-red-500 p-1">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials CRUD */}
      <section className="space-y-4">
        <h3 className="text-xl font-serif">Client Testimonials</h3>
        <form
          onSubmit={addTestimonial}
          className="p-5 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xs grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          <input
            required
            placeholder="Client Name"
            value={newTestimonial.clientName}
            onChange={(e) => setNewTestimonial({ ...newTestimonial, clientName: e.target.value })}
            className="min-h-[42px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs text-sm"
          />
          <input
            required
            placeholder="Event Type"
            value={newTestimonial.eventType}
            onChange={(e) => setNewTestimonial({ ...newTestimonial, eventType: e.target.value })}
            className="min-h-[42px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs text-sm"
          />
          <button
            type="submit"
            className="min-h-[42px] bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-widest font-semibold rounded-xs"
          >
            Add Testimonial
          </button>
          <textarea
            required
            rows={2}
            placeholder="Client quote..."
            value={newTestimonial.quote}
            onChange={(e) => setNewTestimonial({ ...newTestimonial, quote: e.target.value })}
            className="sm:col-span-3 p-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs text-sm"
          />
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {testimonials.map((t) => (
            <div
              key={t._id}
              className="p-4 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xs flex justify-between gap-4"
            >
              <div>
                <p className="text-sm italic">“{t.quote}”</p>
                <p className="text-xs text-muted-light dark:text-muted-dark mt-2">
                  — {t.clientName} ({t.eventType})
                </p>
              </div>
              <button onClick={() => deleteTestimonial(t._id)} className="text-red-500 shrink-0">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Inquiries */}
      <section className="space-y-4">
        <h3 className="text-xl font-serif">Recent Inquiries ({inquiries.length})</h3>
        <div className="space-y-3">
          {inquiries.map((inq) => (
            <div
              key={inq._id}
              className="p-4 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xs text-sm"
            >
              <div className="flex justify-between font-medium">
                <span>{inq.name} ({inq.eventType})</span>
                <span className="text-xs text-muted-light dark:text-muted-dark">
                  {inq.phone} • {inq.email}
                </span>
              </div>
              <p className="text-muted-light dark:text-muted-dark mt-1">{inq.message}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}