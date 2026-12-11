import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user, loading: authLoading, login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && user) {
      navigate(user.role === 'admin' ? '/admin' : '/client-portal', { replace: true });
    }
  }, [authLoading, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login({ email, password });
      toast.success(`Welcome back, ${user.name}`);
      navigate(user.role === 'admin' ? '/admin' : '/client-portal');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20 sm:py-24">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="w-12 h-12 mx-auto mb-5 rounded-full border border-gold-500/50 flex items-center justify-center text-gold-500">
          <LockKeyhole className="w-5 h-5" />
        </div>
        <h1 className="text-3xl font-serif text-center mb-2">Studio Sign In</h1>
        <p className="text-xs uppercase tracking-widest text-center text-muted-light dark:text-muted-dark mb-8">
          Admin & Client Accounts
        </p>
        <form
          onSubmit={handleSubmit}
          className="luxury-card bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark p-6 sm:p-8 rounded-xs space-y-5"
        >
          <div>
            <label className="block text-xs uppercase tracking-widest mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full min-h-[44px] px-3 bg-transparent border border-border-light dark:border-border-dark rounded-xs"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-widest mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full min-h-[44px] px-3 pr-12 bg-transparent border border-border-light dark:border-border-dark rounded-xs"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-0 top-0 w-11 h-11 flex items-center justify-center text-muted-light dark:text-muted-dark"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="premium-button min-h-[48px] w-full bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark text-xs uppercase tracking-widest font-semibold disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}