import { POSSIBLE_MATCH_THUMBNAIL_WIDTH } from "../../utils/mushroomApiMappers";

const MATCH_THUMBNAIL_MIN_SIZE = 72;

/**
 * Photo-match thumbnail size for the user's font scale. Figma size (120pt) at default text; as text
 * grows the photo shrinks proportionally (min 72pt) so a long single word in the name
 * (e.g. "Cordilleran") fits the name column instead of breaking mid-word.
 */
export function getMatchThumbnailSize(fontScale: number): number {
  const scale = fontScale > 0 ? fontScale : 1;
  const max = POSSIBLE_MATCH_THUMBNAIL_WIDTH;
  return Math.round(Math.min(max, Math.max(MATCH_THUMBNAIL_MIN_SIZE, (max * 1.2) / scale)));
}

/** Above this font scale a sound-match card's name column (between photo and play) is too narrow. */
const SOUND_MATCH_STACK_FONT_SCALE = 1.3;

/**
 * Sound-match cards keep photo · name · play in one row at default and slightly larger text, and
 * move the name and details to a full-width row below the photo and play button at large text, so
 * long single words in bird names never break mid-word.
 */
export function shouldStackSoundMatchCard(fontScale: number): boolean {
  return fontScale >= SOUND_MATCH_STACK_FONT_SCALE;
}
