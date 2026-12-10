/**
 * Zoom at which the designed pixel radii match the activity area on the ground.
 * This is also the zoom the camera uses when it opens on a chosen location.
 */
export const ACTIVITY_CIRCLE_REFERENCE_ZOOM = 12;

type Expression = readonly unknown[];

/**
 * Pixel radius at `zoom` for a circle whose designed size is `designedPixels`
 * at {@link ACTIVITY_CIRCLE_REFERENCE_ZOOM}.
 *
 * Below that zoom the radius follows the map scale (each level halves the
 * ground a pixel covers), so the circle keeps the same ground area. At and
 * above it the radius stays at the designed size, so a close view keeps a
 * readable marker instead of painting the screen.
 */
export function activityCirclePixels(
  designedPixels: number,
  zoom: number
): number {
  if (zoom >= ACTIVITY_CIRCLE_REFERENCE_ZOOM) return designedPixels;
  return designedPixels * 2 ** (zoom - ACTIVITY_CIRCLE_REFERENCE_ZOOM);
}

/**
 * Mapbox paint expression for {@link activityCirclePixels}.
 * `["zoom"]` has to be the input of this top-level interpolate.
 * `designedPixels` may itself be an expression, such as a step on point count.
 */
export function activityCircleRadius(
  designedPixels: number | Expression
): unknown[] {
  const atZoom0 =
    typeof designedPixels === "number"
      ? activityCirclePixels(designedPixels, 0)
      : ["*", designedPixels, 2 ** -ACTIVITY_CIRCLE_REFERENCE_ZOOM];
  return [
    "interpolate",
    ["exponential", 2],
    ["zoom"],
    0,
    atZoom0,
    ACTIVITY_CIRCLE_REFERENCE_ZOOM,
    designedPixels,
  ];
}
