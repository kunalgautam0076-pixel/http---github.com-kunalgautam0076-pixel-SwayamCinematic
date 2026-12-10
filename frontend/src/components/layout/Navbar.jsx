import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Sun, Moon, Lock, LayoutDashboard } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import BrandLogo from '../common/BrandLogo';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const NAV_LINKS = [
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/services', label: 'Services' },
  { to: '/client-portal', label: 'Client Portal' },
  { to: '/journal', label: 'Journal' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { isAdmin } = useAuth();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 16);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [drawerOpen]);

  return (
    <header className={`sticky top-0 z-50 backdrop-blur-md border-b transition-all duration-300 ${
      scrolled
        ? 'h-[68px] bg-canvas-light/95 dark:bg-canvas-dark/95 border-border-light dark:border-border-dark shadow-[0_8px_30px_rgba(0,0,0,.06)]'
        : 'h-20 bg-canvas-light/80 dark:bg-canvas-dark/80 border-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 focus:outline-none">
          <BrandLogo className="h-11 sm:h-12 w-auto rounded-xs" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-xs uppercase tracking-[0.18em] transition-colors ${
                  isActive
                    ? 'text-gold-600 dark:text-gold-400 font-semibold'
                    : 'text-muted-light dark:text-muted-dark hover:text-ink-light dark:hover:text-ink-dark'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            aria-pressed={theme === 'dark'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-subtle-light dark:hover:bg-subtle-dark transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-gold-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {isAdmin ? (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs uppercase tracking-widest px-3 py-2 border border-gold-500 text-gold-600 dark:text-gold-400 rounded-xs"
            >
              <LayoutDashboard className="w-3.5 h-3.5" /> Admin
            </Link>
          ) : (
            <Link
              to="/login"
              aria-label="Account login"
              className="hidden sm:inline-flex w-11 h-11 items-center justify-center rounded-full hover:bg-subtle-light dark:hover:bg-subtle-dark"
            >
              <Lock className="w-4 h-4" />
            </Link>
          )}

          <Link
            to="/book"
            className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-6 bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-[0.18em] font-semibold hover:opacity-90 transition-opacity rounded-xs"
          >
            Book a Session
          </Link>

          <button
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-navigation"
            className="lg:hidden w-11 h-11 flex items-center justify-center"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Mobile Slide-Out Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              id="mobile-navigation"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.28 }}
              className="fixed top-0 right-0 bottom-0 z-[70] w-[82vw] max-w-80 bg-canvas-light dark:bg-canvas-dark p-6 flex flex-col justify-between border-l border-border-light dark:border-border-dark lg:hidden"
            >
              <div>
                <div className="flex items-center justify-between mb-8">
                  <BrandLogo className="h-9" />
                  <button
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close menu"
                    className="w-11 h-11 flex items-center justify-center"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <nav className="flex flex-col gap-2">
                  {NAV_LINKS.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      onClick={() => setDrawerOpen(false)}
                      className="min-h-[44px] flex items-center text-sm uppercase tracking-[0.18em] border-b border-border-light/60 dark:border-border-dark/60"
                    >
                      {link.label}
                    </NavLink>
                  ))}
                  {isAdmin && (
                    <NavLink
                      to="/admin"
                      onClick={() => setDrawerOpen(false)}
                      className="min-h-[44px] flex items-center text-sm uppercase tracking-[0.18em] text-gold-500"
                    >
                      Admin Dashboard
                    </NavLink>
                  )}
                </nav>
              </div>
              <Link
                to="/book"
                onClick={() => setDrawerOpen(false)}
                className="min-h-[48px] w-full flex items-center justify-center bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-widest font-semibold"
              >
                Book a Session
              </Link>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}