import type { Polygon } from "geojson";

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
const MAX_LATITUDE = 85.05112878;
/** Web Mercator metres covered by one screen pixel at zoom 0 on the equator. */
const METRES_PER_PIXEL_AT_ZOOM_0 = 156543.03392;
const METRES_PER_DEGREE_LAT = 111_320;

/** Ground size of one map pixel at the given latitude and zoom. */
export function metresPerPixel(latitude: number, zoom: number): number {
  const clampedLat = Math.max(
    -MAX_LATITUDE + 1e-6,
    Math.min(MAX_LATITUDE - 1e-6, latitude)
  );
  return (
    (METRES_PER_PIXEL_AT_ZOOM_0 * Math.cos((clampedLat * Math.PI) / 180)) /
    2 ** Math.max(0, zoom)
  );
}

/**
 * GeoJSON polygon approximating a circle of fixed ground radius.
 * The selected area uses this so zooming does not inflate a screen-pixel circle.
 */
export function circlePolygon(
  center: [number, number],
  radiusMetres: number,
  steps = 64
): Polygon {
  const [lng, lat] = center;
  const latRad = (lat * Math.PI) / 180;
  const metresPerDegreeLng = Math.max(
    METRES_PER_DEGREE_LAT * Math.cos(latRad),
    1e-6
  );
  const dLat = radiusMetres / METRES_PER_DEGREE_LAT;
  const dLng = radiusMetres / metresPerDegreeLng;
  const ring: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    ring.push([lng + dLng * Math.cos(t), lat + dLat * Math.sin(t)]);
  }
  return { type: "Polygon", coordinates: [ring] };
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
