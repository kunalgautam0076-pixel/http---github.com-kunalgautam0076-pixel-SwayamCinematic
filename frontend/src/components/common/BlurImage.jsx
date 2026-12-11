import { useState } from 'react';
import { optimizeCloudinaryUrl } from '../../utils/cloudinaryUrl';

export default function BlurImage({
  src,
  alt,
  className = '',
  protectedMode = false,
  width = 900,
  eager = false,
  ...props
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className={`relative block h-full w-full min-h-0 overflow-hidden bg-subtle-light dark:bg-subtle-dark ${
        protectedMode ? 'proof-protected' : ''
      }`}
      onContextMenu={protectedMode ? (e) => e.preventDefault() : undefined}
    >
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-subtle-light dark:bg-subtle-dark" />
      )}
      <img
        src={optimizeCloudinaryUrl(src, width)}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : 'auto'}
        decoding="async"
        draggable={!protectedMode}
        onLoad={() => setLoaded(true)}
        onError={(event) => {
          if (!event.currentTarget.src.endsWith('/og-cover.jpg')) {
            event.currentTarget.src = '/og-cover.jpg';
          }
        }}
        className={`block h-full w-full object-cover transition-all duration-700 ${
          loaded ? 'opacity-100 scale-100 blur-0' : 'opacity-0 scale-105 blur-md'
        } ${className}`}
        {...props}
      />
    </div>
  );
}