import { PHOTO_CREDITS } from './photoCredits';

/**
 * Locality photographs, keyed by the locality's stable `slug` (never by array position).
 * Files live in public/images/localities; licences are in CREDITS.md there.
 */
const BASE = '/images/localities';
export const FALLBACK_IMAGE = `${BASE}/fallback.svg`;

export function localityImage(slug) {
  const credit = PHOTO_CREDITS[slug];
  if (!credit) return { src: FALLBACK_IMAGE, srcSet: undefined, alt: null, credit: null };
  return {
    src: `${BASE}/${slug}.webp`,
    srcSet: `${BASE}/${slug}-sm.webp 640w, ${BASE}/${slug}.webp 1280w`,
    alt: credit.alt,
    credit,
  };
}
