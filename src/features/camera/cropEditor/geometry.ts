export type CropTransform = {
  zoom: number;
  x: number;
  y: number;
  turns: number;
};
export type ImageSize = { width: number; height: number };
export const INITIAL_CROP: CropTransform = { zoom: 1, x: 0, y: 0, turns: 0 };

export function cropGeometry(
  size: ImageSize,
  frame: number,
  value: CropTransform
) {
  const rotated = value.turns % 2 !== 0;
  const width = rotated ? size.height : size.width;
  const height = rotated ? size.width : size.height;
  const zoom = Math.min(6, Math.max(1, value.zoom));
  const scale = (frame / Math.min(width, height)) * zoom;
  const limitX = Math.max(0, (width * scale - frame) / 2);
  const limitY = Math.max(0, (height * scale - frame) / 2);
  const x = Math.min(limitX, Math.max(-limitX, value.x));
  const y = Math.min(limitY, Math.max(-limitY, value.y));
  return {
    transform: { ...value, zoom, x, y },
    // Normalized coordinates in the EXIF-oriented image AFTER clockwise rotation.
    rect: {
      x: (width / 2 - (frame / 2 + x) / scale) / width,
      y: (height / 2 - (frame / 2 + y) / scale) / height,
      width: frame / scale / width,
      height: frame / scale / height,
    },
    scale,
  };
}
