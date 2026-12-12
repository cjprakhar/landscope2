import { useState } from 'react';
import { FALLBACK_IMAGE, localityImage } from '../../utils/localityImages';

/**
 * Responsive, lazy-loaded locality photo with a local fallback (never a broken-image icon).
 * The wrapper sets the aspect ratio; the image covers it.
 */
export default function LocalityImage({ locality, sizes = '(min-width: 1024px) 400px, 100vw', className = '', imgClassName = '', priority = false, children }) {
  const { src, srcSet, alt } = localityImage(locality.slug);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const useFallback = failed || src === FALLBACK_IMAGE;

  return (
    <div className={`relative overflow-hidden bg-sage-light ${className}`}>
      <img
        src={useFallback ? FALLBACK_IMAGE : src}
        srcSet={useFallback ? undefined : srcSet}
        sizes={useFallback ? undefined : sizes}
        alt={useFallback ? `Illustration for ${locality.name} (no photograph available)` : `${alt} – ${locality.name}, ${locality.city}`}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
      />
      {children}
    </div>
  );
}
