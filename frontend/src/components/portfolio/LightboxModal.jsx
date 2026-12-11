import { useEffect, useState, useRef } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Camera } from 'lucide-react';
import { motion } from 'framer-motion';
import { optimizeCloudinaryUrl } from '../../utils/cloudinaryUrl';

export default function LightboxModal({ items, currentIndex, onClose, onNavigate }) {
  const [zoomed, setZoomed] = useState(false);
  const [showExif, setShowExif] = useState(false);
  const touchStartX = useRef(0);

  const item = items[currentIndex];

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate((currentIndex + 1) % items.length);
      if (e.key === 'ArrowLeft') onNavigate((currentIndex - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [currentIndex, items.length, onClose, onNavigate]);

  if (!item) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/95 text-white flex flex-col justify-between p-4 sm:p-6"
      onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        if (delta > 60) onNavigate((currentIndex - 1 + items.length) % items.length);
        if (delta < -60) onNavigate((currentIndex + 1) % items.length);
      }}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg sm:text-xl font-serif">{item.title}</h3>
          <p className="text-xs text-white/60 uppercase tracking-widest">
            {item.category} {item.location ? `• ${item.location}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowExif((s) => !s)}
            className={`h-11 px-3 rounded-xs text-xs uppercase tracking-widest flex items-center gap-1.5 border ${
              showExif ? 'border-gold-500 text-gold-400' : 'border-white/20 text-white/80'
            }`}
          >
            <Camera className="w-4 h-4" /> EXIF
          </button>
          <button
            onClick={() => setZoomed((z) => !z)}
            aria-label="Toggle zoom"
            className="w-11 h-11 flex items-center justify-center hover:bg-white/10 rounded-full"
          >
            {zoomed ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
          </button>
          <button
            onClick={onClose}
            aria-label="Close lightbox"
            className="w-11 h-11 flex items-center justify-center hover:bg-white/10 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Image */}
      <div className="relative flex-1 flex items-center justify-center overflow-hidden my-4">
        <button
          onClick={() => onNavigate((currentIndex - 1 + items.length) % items.length)}
          aria-label="Previous image"
          className="hidden sm:flex absolute left-2 z-10 w-12 h-12 rounded-full bg-black/50 hover:bg-black/80 items-center justify-center"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <img
          src={optimizeCloudinaryUrl(item.imageUrl, 1600)}
          alt={item.title}
          onClick={() => setZoomed((z) => !z)}
          className={`max-h-[78vh] max-w-full object-contain transition-transform duration-300 cursor-zoom-in ${
            zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
          }`}
        />

        <button
          onClick={() => onNavigate((currentIndex + 1) % items.length)}
          aria-label="Next image"
          className="hidden sm:flex absolute right-2 z-10 w-12 h-12 rounded-full bg-black/50 hover:bg-black/80 items-center justify-center"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* EXIF Drawer */}
      {showExif && item.exif && (
        <div className="max-w-2xl mx-auto w-full bg-white/10 backdrop-blur-md px-5 py-3 rounded-xs flex flex-wrap justify-between gap-4 text-xs text-white/90">
          <span><strong>Camera:</strong> {item.exif.camera}</span>
          <span><strong>Lens:</strong> {item.exif.lens}</span>
          <span><strong>Aperture:</strong> {item.exif.aperture}</span>
          <span><strong>Shutter:</strong> {item.exif.shutterSpeed}</span>
          <span><strong>ISO:</strong> {item.exif.iso}</span>
        </div>
      )}
    </motion.div>
  );
}