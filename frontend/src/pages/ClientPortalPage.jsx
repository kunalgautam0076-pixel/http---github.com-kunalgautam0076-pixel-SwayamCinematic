import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ArrowRight } from 'lucide-react';

export default function ClientPortalPage() {
  const [slug, setSlug] = useState('');
  const navigate = useNavigate();

  const handleOpen = (e) => {
    e.preventDefault();
    if (!slug.trim()) return;
    navigate(`/gallery/${slug.trim().toLowerCase()}`);
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center">
      <div className="w-14 h-14 mx-auto mb-6 rounded-full bg-subtle-light dark:bg-subtle-dark flex items-center justify-center">
        <Lock className="w-6 h-6 text-gold-500" />
      </div>
      <h1 className="text-4xl font-serif mb-3">Client Proofing Portal</h1>
      <p className="text-sm text-muted-light dark:text-muted-dark mb-8">
        Enter the gallery code from your Swayam Cinematic email to view proofs, select favorites
        for retouching, or download high-resolution finals.
      </p>

      <form onSubmit={handleOpen} className="space-y-4 text-left">
        <div>
          <label className="block text-xs uppercase tracking-widest mb-1.5">Gallery Code</label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="e.g., aarav-meera-2026"
            required
            className="w-full min-h-[48px] px-4 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xs"
          />
        </div>
        <button
          type="submit"
          className="min-h-[48px] w-full bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-[0.2em] font-semibold flex items-center justify-center gap-2"
        >
          Access Gallery <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}