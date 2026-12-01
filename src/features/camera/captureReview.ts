import type { CroppedImageObject } from "./cropImageAndReturnObject";
export const MAX_CAPTURE_IMAGES = 2;
export function appendCaptureImage(
  images: CroppedImageObject[],
  image: CroppedImageObject
): CroppedImageObject[] {
  if (images.some((existing) => existing.uri === image.uri)) return images;
  return images.length < MAX_CAPTURE_IMAGES
    ? [...images, image]
    : [images[0], image];
}
