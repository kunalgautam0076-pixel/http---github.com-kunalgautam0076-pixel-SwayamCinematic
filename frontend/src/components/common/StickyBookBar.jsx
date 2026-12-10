import { Link, useLocation } from 'react-router-dom';
import { Calendar } from 'lucide-react';

export default function StickyBookBar() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/book') || pathname.startsWith('/admin')) return null;

  return (
    <div
      data-sticky-book
      className="fixed bottom-0 inset-x-0 z-40 sm:hidden bg-surface-light/95 dark:bg-surface-dark/95 backdrop-blur-md border-t border-border-light dark:border-border-dark px-4 py-3 flex items-center justify-between gap-3"
    >
      <div>
        <p className="text-xs uppercase tracking-widest text-muted-light dark:text-muted-dark">
          2026 / 2027 Dates Open
        </p>
        <p className="text-sm font-medium">Swayam Cinematic</p>
      </div>
      <Link
        to="/book"
        className="min-h-[44px] px-5 bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-widest font-semibold flex items-center gap-2 rounded-xs"
      >
        <Calendar className="w-4 h-4" />
        Book Now
      </Link>
    </div>
  );
}