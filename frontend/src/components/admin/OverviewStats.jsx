import { useEffect, useState } from 'react';
import { IndianRupee, CalendarClock, Mail, FolderLock } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../../api/axios';
import { formatINR } from '../../utils/formatCurrency';

export default function OverviewStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/stats')
      .then(({ data }) => setStats(data.stats))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-28 bg-subtle-light dark:bg-subtle-dark animate-pulse rounded-xs" />
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: 'Deposits Collected',
      value: formatINR(stats?.totalRevenue || 0),
      sub: `Projected: ${formatINR(stats?.projectedRevenue || 0)}`,
      icon: IndianRupee,
    },
    {
      label: 'Upcoming Shoots',
      value: stats?.upcomingShoots ?? 0,
      sub: 'Confirmed & pending',
      icon: CalendarClock,
    },
    {
      label: 'Pending Inquiries',
      value: stats?.pendingInquiries ?? 0,
      sub: 'Awaiting response',
      icon: Mail,
    },
    {
      label: 'Active Client Galleries',
      value: stats?.activeGalleries ?? 0,
      sub: 'Proofing & finals',
      icon: FolderLock,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="p-5 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xs"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs uppercase tracking-widest text-muted-light dark:text-muted-dark">
                  {card.label}
                </span>
                <Icon className="w-4 h-4 text-gold-500" />
              </div>
              <p className="text-3xl font-serif">{card.value}</p>
              <p className="text-xs text-muted-light dark:text-muted-dark mt-1">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Monthly Bookings & Revenue Chart */}
      <div className="p-6 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xs">
        <h3 className="text-xl font-serif mb-6">Monthly Bookings Overview</h3>
        {stats?.monthlyChart?.length ? (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthlyChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2B2B2B" opacity={0.2} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#171717',
                    border: '1px solid #2B2B2B',
                    color: '#F5F3EE',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="bookings" name="Shoots" fill="#C6A87C" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm text-muted-light dark:text-muted-dark py-10 text-center">
            No booking data yet. Confirmed bookings will appear here automatically.
          </p>
        )}
      </div>
    </div>
  );
}