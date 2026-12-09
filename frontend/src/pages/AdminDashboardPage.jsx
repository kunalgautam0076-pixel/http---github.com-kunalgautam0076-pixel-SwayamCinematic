import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Image as ImageIcon,
  FolderLock,
  Calendar,
  FileText,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/common/BrandLogo';
import OverviewStats from '../components/admin/OverviewStats';
import PortfolioManager from '../components/admin/PortfolioManager';
import GalleryManager from '../components/admin/GalleryManager';
import BookingManager from '../components/admin/BookingManager';
import ContentManager from '../components/admin/ContentManager';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'portfolio', label: 'Portfolio', icon: ImageIcon },
  { id: 'galleries', label: 'Client Galleries', icon: FolderLock },
  { id: 'bookings', label: 'Bookings', icon: Calendar },
  { id: 'content', label: 'Content & Inquiries', icon: FileText },
];

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-canvas-light dark:bg-canvas-dark">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-surface-light dark:bg-surface-dark border-b lg:border-b-0 lg:border-r border-border-light dark:border-border-dark p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between lg:block mb-6">
            <BrandLogo className="h-10 rounded-xs" />
            <Link
              to="/"
              className="lg:mt-3 inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-muted-light hover:text-gold-500"
            >
              View Site <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[44px] px-3.5 rounded-xs text-xs uppercase tracking-widest flex items-center gap-3 whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? 'bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark font-semibold'
                      : 'text-muted-light dark:text-muted-dark hover:bg-subtle-light dark:hover:bg-subtle-dark'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <button
          onClick={handleLogout}
          className="hidden lg:flex min-h-[44px] px-3.5 items-center gap-3 text-xs uppercase tracking-widest text-red-500 hover:bg-red-500/10 rounded-xs mt-8"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-7xl w-full mx-auto">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400">
            Swayam Cinematic Admin
          </p>
          <h1 className="text-3xl sm:text-4xl font-serif capitalize mt-1">
            {TABS.find((t) => t.id === activeTab)?.label}
          </h1>
        </div>

        {activeTab === 'overview' && <OverviewStats />}
        {activeTab === 'portfolio' && <PortfolioManager />}
        {activeTab === 'galleries' && <GalleryManager />}
        {activeTab === 'bookings' && <BookingManager />}
        {activeTab === 'content' && <ContentManager />}
      </main>
    </div>
  );
}