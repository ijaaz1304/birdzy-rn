/** Geographic context survives native cluster splits and tab-source changes. */
export type ExploreSelectedArea = {
  center: [number, number];
  bounds: [number, number, number, number];
};
export function areaForCoordinates(
  points: number[][],
  center: [number, number]
): ExploreSelectedArea {
  let west = center[0],
    east = center[0],
    south = center[1],
    north = center[1];
  for (const [lng, lat] of points) {
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) continue;
    west = Math.min(west, lng);
    east = Math.max(east, lng);
    south = Math.min(south, lat);
    north = Math.max(north, lat);
  }
  // Map observations can be snapped to a 0.01 degree grid. Include their source cells.
  return {
    center,
    bounds: [
      Math.max(-180, west - 0.006),
      Math.max(-90, south - 0.006),
      Math.min(180, east + 0.006),
      Math.min(90, north + 0.006),
    ],
  };
}
export function insideArea(
  point: number[],
  area: ExploreSelectedArea
): boolean {
  const [w, s, e, n] = area.bounds;
  return point[0] >= w && point[0] <= e && point[1] >= s && point[1] <= n;
}
export function areaLabel(
  area: ExploreSelectedArea | null,
  searchedLabel?: string,
  selectedPlaceName?: string | null
): string | undefined {
  if (!area) return searchedLabel;
  const place = selectedPlaceName?.trim();
  if (place) return place;
  return searchedLabel?.trim() || undefined;
}
