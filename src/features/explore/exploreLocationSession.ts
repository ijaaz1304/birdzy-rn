import { getAccountSessionVersion } from "../../services/session/accountSession";
import type { ExploreSelectedLocation } from "./components/ExploreLocationSearchBar";
let selected: { version: number; location: ExploreSelectedLocation } | null =
  null;
export function rememberedExploreLocation(): ExploreSelectedLocation | null {
  if (selected?.version !== getAccountSessionVersion()) selected = null;
  return selected?.location ?? null;
}
export function rememberExploreLocation(
  location: ExploreSelectedLocation | null
) {
  selected = location
    ? { version: getAccountSessionVersion(), location }
    : null;
}
