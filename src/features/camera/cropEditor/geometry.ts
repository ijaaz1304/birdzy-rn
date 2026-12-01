export type CropTransform = {
  zoom: number;
  x: number;
  y: number;
  turns: number;
};
export type ImageSize = { width: number; height: number };
/** Crop box edges in points, relative to the centre of the photo viewport. */
export type CropBox = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};
export type CropCorner = "topLeft" | "topRight" | "bottomLeft" | "bottomRight";
export const INITIAL_CROP: CropTransform = { zoom: 1, x: 0, y: 0, turns: 0 };
export const MIN_CROP_SIDE = 64;

/** Photo viewport height relative to the crop frame width (Figma 425 / 335). */
export const VIEWPORT_RATIO = 1.27;

/** The Figma square crop frame, centred in the viewport. */
export const initialCropBox = (frame: number): CropBox => ({
  left: -frame / 2,
  top: -frame / 2,
  right: frame / 2,
  bottom: frame / 2,
});

const orientedSize = (size: ImageSize, turns: number) =>
  turns % 2 !== 0
    ? { width: size.height, height: size.width }
    : { width: size.width, height: size.height };

/** Points per image pixel at zoom 1: the whole (rotated) photo fits the viewport. */
export function fitScale(
  size: ImageSize,
  frame: number,
  viewportHeight: number,
  turns: number
) {
  const { width, height } = orientedSize(size, turns);
  return Math.min(frame / width, viewportHeight / height);
}

/** Crop box covering the complete photo at zoom 1 (the initial selection). */
export function fullImageBox(
  size: ImageSize,
  frame: number,
  viewportHeight: number,
  turns: number
): CropBox {
  const { width, height } = orientedSize(size, turns);
  const base = fitScale(size, frame, viewportHeight, turns);
  return {
    left: -(width * base) / 2,
    top: -(height * base) / 2,
    right: (width * base) / 2,
    bottom: (height * base) / 2,
  };
}

export function cropGeometry(
  size: ImageSize,
  frame: number,
  value: CropTransform,
  box: CropBox = initialCropBox(frame),
  viewportHeight: number = frame * VIEWPORT_RATIO
) {
  const { width, height } = orientedSize(size, value.turns);
  const base = fitScale(size, frame, viewportHeight, value.turns);
  // Never zoom out so far that the photo stops covering the crop box.
  const minZoom = Math.max(
    1,
    (box.right - box.left) / (width * base),
    (box.bottom - box.top) / (height * base)
  );
  const zoom = Math.min(Math.max(6, minZoom), Math.max(minZoom, value.zoom));
  const scale = base * zoom;
  const halfW = (width * scale) / 2;
  const halfH = (height * scale) / 2;
  const clamp = (v: number, lo: number, hi: number) =>
    lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v));
  const x = clamp(value.x, box.right - halfW, box.left + halfW);
  const y = clamp(value.y, box.bottom - halfH, box.top + halfH);
  return {
    transform: { ...value, zoom, x, y },
    // Normalized coordinates in the EXIF-oriented image AFTER clockwise rotation.
    rect: {
      x: (width / 2 + (box.left - x) / scale) / width,
      y: (height / 2 + (box.top - y) / scale) / height,
      width: (box.right - box.left) / scale / width,
      height: (box.bottom - box.top) / scale / height,
    },
    scale,
  };
}

/**
 * Drag one crop corner by (dx, dy) from `start`, keeping the box inside the
 * visible photo (`limits`) and at least MIN_CROP_SIDE on each side.
 */
export function moveCropCorner(
  start: CropBox,
  corner: CropCorner,
  dx: number,
  dy: number,
  limits: CropBox
): CropBox {
  const next = { ...start };
  const minWidth = Math.min(
    MIN_CROP_SIDE,
    start.right - start.left,
    limits.right - limits.left
  );
  const minHeight = Math.min(
    MIN_CROP_SIDE,
    start.bottom - start.top,
    limits.bottom - limits.top
  );
  if (corner === "topLeft" || corner === "bottomLeft")
    next.left = Math.min(
      start.right - minWidth,
      Math.max(limits.left, start.left + dx)
    );
  else
    next.right = Math.max(
      start.left + minWidth,
      Math.min(limits.right, start.right + dx)
    );
  if (corner === "topLeft" || corner === "topRight")
    next.top = Math.min(
      start.bottom - minHeight,
      Math.max(limits.top, start.top + dy)
    );
  else
    next.bottom = Math.max(
      start.top + minHeight,
      Math.min(limits.bottom, start.bottom + dy)
    );
  return next;
}

/** Where the crop box may go: the part of the photo visible in the viewport. */
export function cropLimits(
  size: ImageSize,
  frame: number,
  viewportHeight: number,
  value: CropTransform
): CropBox {
  const { width, height } = orientedSize(size, value.turns);
  const scale = fitScale(size, frame, viewportHeight, value.turns) * value.zoom;
  return {
    left: Math.max(-frame / 2, value.x - (width * scale) / 2),
    right: Math.min(frame / 2, value.x + (width * scale) / 2),
    top: Math.max(-viewportHeight / 2, value.y - (height * scale) / 2),
    bottom: Math.min(viewportHeight / 2, value.y + (height * scale) / 2),
  };
}

/** Translate the frame without moving the photo or changing selection size. */
export function moveCropBox(
  start: CropBox,
  dx: number,
  dy: number,
  limits: CropBox
): CropBox {
  const x = Math.max(
    limits.left - start.left,
    Math.min(limits.right - start.right, dx)
  );
  const y = Math.max(
    limits.top - start.top,
    Math.min(limits.bottom - start.bottom, dy)
  );
  return {
    left: start.left + x,
    right: start.right + x,
    top: start.top + y,
    bottom: start.bottom + y,
  };
}
