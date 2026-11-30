/** Figma size of the sound-identify hero illustration (entry and no-match screens). */
const SOUND_HERO_WIDTH = 219;
const SOUND_HERO_HEIGHT = 168;
/** Smallest share of the Figma size the hero may shrink to at the largest fonts. */
const SOUND_HERO_MIN_SCALE = 0.6;

/**
 * Hero size for the user's font scale. Exact Figma size at default text; as text grows the
 * illustration shrinks proportionally (to 60% at most) so the copy and the record button still
 * fit on these non-scrolling screens. Aspect ratio is kept.
 */
export function getSoundHeroSize(fontScale: number): { width: number; height: number } {
  const fs = fontScale > 0 ? fontScale : 1;
  const scale = Math.min(1, Math.max(SOUND_HERO_MIN_SCALE, 1.2 / fs));
  return {
    width: Math.round(SOUND_HERO_WIDTH * scale),
    height: Math.round(SOUND_HERO_HEIGHT * scale),
  };
}
