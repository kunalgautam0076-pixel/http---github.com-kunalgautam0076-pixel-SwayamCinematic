import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import BlurImage from '../components/common/BlurImage';
import LightboxModal from '../components/portfolio/LightboxModal';
import Reveal from '../components/common/Reveal';

const CATEGORIES = ['All', 'Weddings', 'Portraits', 'Editorial', 'Commercial', 'Events'];

export default function PortfolioPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  useEffect(() => {
    const fetchPortfolio = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page, limit: 12 });
        if (category !== 'All') params.append('category', category);
        if (search.trim()) params.append('search', search.trim());

        const { data } = await api.get(`/portfolio?${params.toString()}`);
        setItems((prev) => (page === 1 ? data.items : [...prev, ...data.items]));
        setTotalPages(data.pagination?.pages || 1);
      } finally {
        setLoading(false);
      }
    };
    fetchPortfolio();
  }, [category, search, page]);

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setPage(1);
    setSearchParams(cat === 'All' ? {} : { category: cat });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <p className="text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400 mb-2">Archive</p>
        <h1 className="text-4xl sm:text-6xl">Portfolio</h1>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-10">
        <div className="flex flex-wrap justify-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`min-h-[40px] px-4 text-xs uppercase tracking-[0.16em] transition-colors rounded-xs ${
                category === cat
                  ? 'bg-ink-light text-canvas-light dark:bg-gold-500 dark:text-canvas-dark font-semibold'
                  : 'bg-subtle-light dark:bg-subtle-dark text-muted-light dark:text-muted-dark hover:text-ink-light dark:hover:text-ink-dark'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-light" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search location or tag..."
            className="w-full min-h-[44px] pl-10 pr-4 bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark text-sm rounded-xs focus:outline-none focus:border-gold-500"
          />
        </div>
      </div>

      {/* Responsive Masonry Grid */}
      <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-5 space-y-5">
        {items.map((item, idx) => (
          <Reveal
            key={item._id}
            delay={(idx % 4) * 0.06}
            className="break-inside-avoid"
          >
            <div
              onClick={() => setLightboxIdx(idx)}
              className="group cursor-pointer overflow-hidden"
            >
              <div className="aspect-[4/5] w-full overflow-hidden">
                <BlurImage
                  src={item.thumbnailUrl || item.imageUrl}
                  alt={item.title}
                  className="group-hover:scale-105"
                />
              </div>
              <div className="pt-2.5 flex justify-between items-center text-xs">
                <span className="font-medium truncate">{item.title}</span>
                <span className="text-muted-light dark:text-muted-dark">{item.category}</span>
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      {!loading && items.length === 0 && (
        <p className="text-center text-muted-light dark:text-muted-dark py-20">
          No portfolio items match your filter.
        </p>
      )}

      {page < totalPages && (
        <div className="text-center mt-12">
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={loading}
            className="min-h-[48px] px-8 border border-border-light dark:border-border-dark text-xs uppercase tracking-[0.2em] hover:border-gold-500"
          >
            {loading ? 'Loading...' : 'Load More'}
          </button>
        </div>
      )}

      <AnimatePresence>
        {lightboxIdx !== null && (
          <LightboxModal
            items={items}
            currentIndex={lightboxIdx}
            onClose={() => setLightboxIdx(null)}
            onNavigate={setLightboxIdx}
          />
        )}
      </AnimatePresence>
    </div>
  );
}