import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronDown, Sparkles, ArrowRight } from 'lucide-react';
import Reveal from '../components/common/Reveal';
import api from '../api/axios';
import { AVAILABLE_ADDONS, useBookingCart } from '../context/BookingCartContext';
import { formatINR } from '../utils/formatCurrency';

const FAQS = [
  {
    q: 'How far in advance should we book Swayam Cinematic?',
    a: 'For peak wedding seasons (October–March), we recommend reserving 6 to 10 months in advance. Portrait and commercial sessions can typically be scheduled 2 to 4 weeks ahead.',
  },
  {
    q: 'How does the booking deposit work?',
    a: 'A 30% non-refundable retainer secures your date on our studio calendar. The remaining balance is due 7 days prior to the shoot or before final high-resolution gallery delivery.',
  },
  {
    q: 'Do you travel for destination weddings and commercial shoots?',
    a: 'Yes. We shoot across India and internationally. Travel and accommodation logistics are itemized transparently in your custom quote.',
  },
  {
    q: 'When will we receive our proof gallery and final edits?',
    a: 'Curated online proofs are delivered within 5–7 days. Final retouched stills and 4K cinematic films are delivered within 3–4 weeks, or within 48 hours with our Express Delivery add-on.',
  },
];

export default function ServicesPage() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);
  const navigate = useNavigate();

  const {
    selectedPackage,
    setSelectedPackage,
    selectedAddons,
    toggleAddon,
    estimatedTotal,
    depositAmount,
  } = useBookingCart();

  useEffect(() => {
    api
      .get('/packages')
      .then(({ data }) => {
        const list = data.packages || [];
        setPackages(list);
        if (!selectedPackage && list.length) {
          setSelectedPackage(list.find((p) => p.popular) || list[0]);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleProceed = (pkg) => {
    setSelectedPackage(pkg);
    navigate('/book');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-24">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <p className="text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400 mb-2">
          Investment
        </p>
        <h1 className="text-4xl sm:text-6xl mb-4">Services & Pricing</h1>
        <p className="text-muted-light dark:text-muted-dark text-sm sm:text-base">
          Transparent collections tailored for weddings, editorial portraits, and commercial
          campaigns. Customize your coverage with our live estimator below.
        </p>
      </div>

      {/* Package Cards */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-96 bg-subtle-light dark:bg-subtle-dark animate-pulse rounded-xs" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          {packages.map((pkg, index) => {
            const isSelected = selectedPackage?._id === pkg._id;
            return (
              <Reveal key={pkg._id} delay={index * 0.1} className="h-full">
              <div
                key={pkg._id}
                onClick={() => setSelectedPackage(pkg)}
                className={`luxury-card relative h-full flex flex-col justify-between p-8 border rounded-xs cursor-pointer transition-all ${
                  pkg.popular
                    ? 'border-gold-500 bg-surface-light dark:bg-surface-dark shadow-lg'
                    : isSelected
                      ? 'border-ink-light dark:border-ink-dark bg-surface-light dark:bg-surface-dark'
                      : 'border-border-light dark:border-border-dark bg-surface-light/60 dark:bg-surface-dark/60 hover:border-gold-500/60'
                }`}
              >
                {pkg.popular && (
                  <span className="absolute -top-3 left-8 bg-gold-500 text-canvas-dark text-[10px] uppercase tracking-[0.2em] font-bold px-3 py-1 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Most Popular
                  </span>
                )}

                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-muted-light dark:text-muted-dark">
                    {pkg.tier} • {pkg.durationHours} Hours
                  </p>
                  <h2 className="text-2xl sm:text-3xl mt-2">{pkg.name}</h2>
                  <p className="text-3xl font-serif text-gold-600 dark:text-gold-400 mt-4">
                    {formatINR(pkg.price)}
                  </p>
                  <p className="text-sm text-muted-light dark:text-muted-dark mt-3 leading-relaxed">
                    {pkg.description}
                  </p>

                  <ul className="mt-6 pt-6 border-t border-border-light dark:border-border-dark space-y-3">
                    {pkg.deliverables.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm">
                        <Check className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleProceed(pkg);
                  }}
                  className={`mt-8 min-h-[48px] w-full text-xs uppercase tracking-[0.2em] font-semibold flex items-center justify-center gap-2 transition-colors rounded-xs ${
                    pkg.popular
                      ? 'bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark hover:opacity-90'
                      : 'border border-ink-light dark:border-ink-dark hover:bg-ink-light hover:text-canvas-light dark:hover:bg-ink-dark dark:hover:text-canvas-dark'
                  }`}
                >
                  Select & Book <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              </Reveal>
            );
          })}
        </div>
      )}

      {/* Interactive Add-on Estimator */}
      <section className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark p-6 sm:p-10 rounded-xs">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400">
                Customize Your Shoot
              </p>
              <h2 className="text-3xl mt-1">Interactive Add-on Estimator</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {AVAILABLE_ADDONS.map((addon) => {
                const active = selectedAddons.some((a) => a.id === addon.id);
                return (
                  <button
                    key={addon.id}
                    type="button"
                    onClick={() => toggleAddon(addon)}
                    className={`min-h-[68px] p-4 border text-left flex items-center justify-between gap-3 rounded-xs transition-colors ${
                      active
                        ? 'border-gold-500 bg-gold-500/10'
                        : 'border-border-light dark:border-border-dark hover:border-gold-500/50'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-medium">{addon.name}</p>
                      <p className="text-xs text-muted-light dark:text-muted-dark mt-0.5">
                        +{formatINR(addon.price)}
                      </p>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-xs border flex items-center justify-center ${
                        active ? 'bg-gold-500 border-gold-500 text-black' : 'border-border-light dark:border-border-dark'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Summary Card */}
          <div className="bg-subtle-light dark:bg-subtle-dark p-6 rounded-xs space-y-4">
            <h3 className="text-xl font-serif">Estimated Summary</h3>
            <div className="space-y-2 text-sm border-b border-border-light dark:border-border-dark pb-4">
              <div className="flex justify-between">
                <span className="text-muted-light dark:text-muted-dark">
                  {selectedPackage?.name || 'No package selected'}
                </span>
                <span>{formatINR(selectedPackage?.price || 0)}</span>
              </div>
              {selectedAddons.map((a) => (
                <div key={a.id} className="flex justify-between">
                  <span className="text-muted-light dark:text-muted-dark">{a.name}</span>
                  <span>+{formatINR(a.price)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xs uppercase tracking-widest">Estimated Total</span>
              <span className="text-2xl font-serif text-gold-600 dark:text-gold-400">
                {formatINR(estimatedTotal)}
              </span>
            </div>
            <p className="text-xs text-muted-light dark:text-muted-dark">
              Booking Deposit (30%): <strong>{formatINR(depositAmount)}</strong>
            </p>
            <button
              type="button"
              onClick={() => navigate('/book')}
              className="min-h-[48px] w-full bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-[0.2em] font-semibold rounded-xs"
            >
              Continue to Date Picker
            </button>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400 mb-2">FAQ</p>
          <h2 className="text-3xl sm:text-4xl">Common Questions</h2>
        </div>
        <div className="divide-y divide-border-light dark:divide-border-dark border-y border-border-light dark:border-border-dark">
          {FAQS.map((faq, idx) => (
            <div key={idx} className="py-5">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between text-left gap-4"
              >
                <span className="font-medium text-base">{faq.q}</span>
                <ChevronDown
                  className={`w-5 h-5 shrink-0 transition-transform ${
                    openFaq === idx ? 'rotate-180 text-gold-500' : ''
                  }`}
                />
              </button>
              {openFaq === idx && (
                <p className="mt-3 text-sm text-muted-light dark:text-muted-dark leading-relaxed">
                  {faq.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}