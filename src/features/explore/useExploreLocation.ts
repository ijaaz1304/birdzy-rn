import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import {
  checkLocationPermission,
  ensurePermission,
} from "../../services/permissions/permission.service";
import { getCurrentLocation, type Location } from "../../utils/locationService";
import { distanceKm } from "./services/exploreGeoJSON";
import { getAccountSessionVersion } from "../../services/session/accountSession";
import { isValidCoordinate } from "./utils/locationCoordinates";
import { reverseGeocodeAddress } from "./utils/geocodingApi";
import type { ExploreSelectedLocation } from "./components/ExploreLocationSearchBar";

import {
  rememberExploreLocation,
  rememberedExploreLocation,
} from "./exploreLocationSession";

type InitialLocation = { lat: number; lng: number; label?: string };
/** Shown for the device location until its place name is known. */
const CURRENT_LOCATION_LABEL = "Current Location";

/** The phone's last known fix, if under a day old (answers at once). */
const LAST_KNOWN = {
  enableHighAccuracy: false,
  maximumAge: 24 * 60 * 60 * 1000,
  timeout: 3000,
};
/** A fix from the last few minutes, waiting up to 8 s for a new one. */
const FRESH = {
  enableHighAccuracy: false,
  maximumAge: 5 * 60 * 1000,
  timeout: 8000,
};
/** A last-known fix this recent is as good as a fresh one. */
const isRecent = (fix: Location) =>
  fix.timestamp != null && Date.now() - fix.timestamp <= FRESH.maximumAge;
/** Smaller moves than this are not worth moving the map for. */
const REFINE_MIN_KM = 0.5;

/** About 100 m: close enough to reuse a place name instead of asking again. */
const placeKey = (latitude: number, longitude: number) =>
  `${latitude.toFixed(3)},${longitude.toFixed(3)}`;
/** Why the device location could not be read. */
export type LocateFailure = {
  message: string;
  /** The phone's location switch is off. */
  systemOff: boolean;
  /** The app is not allowed to use location. */
  permissionOff: boolean;
};
function fromRoute(value?: InitialLocation): ExploreSelectedLocation | null {
  return value && isValidCoordinate(value.lat, value.lng)
    ? {
        latitude: value.lat,
        longitude: value.lng,
        label: value.label ?? "Selected Location",
      }
    : null;
}

export function useExploreLocation(
  initialLocation?: InitialLocation,
  active = true
) {
  const sessionVersion = getAccountSessionVersion();
  const owner = useRef(sessionVersion);
  const [location, setLocation] = useState(
    () => fromRoute(initialLocation) ?? rememberedExploreLocation()
  );
  const editing = useRef(false);
  const permissionPending = useRef(false);
  const [instant, setInstant] = useState(true);
  /**
   * Bumped on every place choice so the map recenters even when the
   * coordinates did not change (e.g. crosshair again after a pan).
   */
  const [focusSignal, setFocusSignal] = useState(0);
  /** The place is where the phone is, rather than one the user picked. */
  const [isDeviceLocation, setIsDeviceLocation] = useState(false);
  const [isLocating, setIsLocating] = useState(!location);
  const [error, setError] = useState<string | null>(null);
  const [systemUnavailable, setSystemUnavailable] = useState(false);
  const explicitLocation = useRef(!!location);
  const generation = useRef(0);
  const inFlight = useRef(false);
  const mounted = useRef(false);
  const selectLocation = useCallback(
    (value: ExploreSelectedLocation, snap = false, fromDevice = false) => {
      if (!isValidCoordinate(value.latitude, value.longitude)) return;
      generation.current++;
      editing.current = false;
      rememberExploreLocation(fromDevice ? null : value);
      explicitLocation.current = true;
      inFlight.current = false;
      setLocation(value);
      setIsDeviceLocation(fromDevice);
      setInstant(snap);
      setFocusSignal((n) => n + 1);
      setIsLocating(false);
      setError(null);
      setSystemUnavailable(false);
    },
    []
  );
  const placeName = useRef<{ key: string; name: string } | null>(null);
  /**
   * Replaces the placeholder label of the device location with its place name
   * once that is known. The map and list never wait for it, and it is dropped if
   * another place has been chosen meanwhile. If the name cannot be found the
   * placeholder stays.
   */
  const nameLocation = useCallback(
    async (latitude: number, longitude: number) => {
      try {
        const name = (await reverseGeocodeAddress(latitude, longitude)).trim();
        if (!name || !mounted.current) return;
        placeName.current = { key: placeKey(latitude, longitude), name };
        setLocation((now) =>
          now &&
          now.label === CURRENT_LOCATION_LABEL &&
          now.latitude === latitude &&
          now.longitude === longitude
            ? { ...now, label: name }
            : now
        );
      } catch {
        // Keep "Current Location".
      }
    },
    []
  );
  /** Puts the map on a device fix, reusing a known place name nearby. */
  const showDevice = useCallback(
    (device: Location, snap: boolean) => {
      const { latitude, longitude } = device;
      const known =
        placeName.current?.key === placeKey(latitude, longitude)
          ? placeName.current.name
          : null;
      selectLocation(
        { latitude, longitude, label: known ?? CURRENT_LOCATION_LABEL },
        snap,
        true
      );
      if (!known) void nameLocation(latitude, longitude);
    },
    [selectLocation, nameLocation]
  );
  /**
   * After showing an older last-known fix, asks for a fresh one and glides
   * there if the phone has moved. Dropped if another place was chosen (or the
   * location asked for again) meanwhile; a failure keeps the last-known fix.
   */
  const refine = useCallback(
    async (shown: Location) => {
      const shownAt = generation.current;
      const fresh = await getCurrentLocation(FRESH).catch(() => null);
      if (
        !fresh ||
        !mounted.current ||
        generation.current !== shownAt ||
        !isValidCoordinate(fresh.latitude, fresh.longitude) ||
        distanceKm(
          { lat: shown.latitude, lng: shown.longitude },
          fresh.longitude,
          fresh.latitude
        ) < REFINE_MIN_KM
      )
        return;
      showDevice(fresh, false);
    },
    [showDevice]
  );
  /**
   * Looks up the device location. Normally this only runs until the user picks
   * a place; `force` is for the user asking for their current location again,
   * which replaces whatever place was searched. Resolves to why it failed, so a
   * caller that has no error area on screen can tell the user.
   */
  const attempt = useCallback(
    async (force = false): Promise<LocateFailure | null> => {
      if (
        !active ||
        inFlight.current ||
        (editing.current && !force) ||
        (explicitLocation.current && !force)
      )
        return null;
      if (force) editing.current = false;
      inFlight.current = true;
      const request = ++generation.current;
      const current = () =>
        mounted.current &&
        generation.current === request &&
        (force || !explicitLocation.current);
      setIsLocating(true);
      setError(null);
      let permissionOff = false;
      try {
        const permission = await checkLocationPermission();
        if (!current()) return null;
        if (!permission.granted) {
          permissionOff = true;
          throw new Error(
            "Location access is off. Search for a location above or allow access in Settings."
          );
        }
        // Last known first, so the map opens at once; a fresh fix may take
        // seconds or never come (indoors, network location off).
        const lastKnown = await getCurrentLocation(LAST_KNOWN).catch(
          () => null
        );
        if (!current()) return null;
        const quick =
          lastKnown &&
          isValidCoordinate(lastKnown.latitude, lastKnown.longitude)
            ? lastKnown
            : null;
        const device = quick ?? (await getCurrentLocation(FRESH));
        if (!current()) return null;
        if (!isValidCoordinate(device.latitude, device.longitude))
          throw new Error("Unable to determine your location.");
        // A first lookup opens the map there; asking again glides to it.
        showDevice(device, !force);
        if (quick && !isRecent(quick)) void refine(quick);
        return null;
      } catch (cause) {
        if (!current()) return null;
        const systemOff = (cause as { code?: number })?.code === 2;
        const message =
          cause instanceof Error
            ? cause.message
            : "Unable to determine your location. Retry or search for a location above.";
        setSystemUnavailable(systemOff);
        setError(message);
        return { message, systemOff, permissionOff };
      } finally {
        if (mounted.current && generation.current === request) {
          inFlight.current = false;
          setIsLocating(false);
        }
      }
    },
    [showDevice, refine, active]
  );
  const cancelPending = useCallback(() => {
    generation.current++;
    inFlight.current = false;
  }, []);
  useEffect(() => {
    if (owner.current === sessionVersion) return;
    owner.current = sessionVersion;
    cancelPending();
    explicitLocation.current = false;
    editing.current = false;
    setLocation(null);
    setIsDeviceLocation(false);
    setError(null);
    setSystemUnavailable(false);
    setIsLocating(active);
    if (active) void attempt();
  }, [sessionVersion, active, attempt, cancelPending]);
  const retryLocation = useCallback(async () => {
    if (!active || inFlight.current || permissionPending.current) return null;
    permissionPending.current = true;
    editing.current = false;
    const request = ++generation.current;
    try {
      const allowed = await ensurePermission("location", false);
      if (!mounted.current || !active || generation.current !== request)
        return null;
      if (allowed) return await attempt(true);
      setError(
        "Location access is off. Search for a location above or allow access in Settings."
      );
      return null;
    } catch {
      if (mounted.current && active && generation.current === request)
        setError(
          "Unable to request location access. Search for a place or try again."
        );
      return null;
    } finally {
      permissionPending.current = false;
    }
  }, [active, attempt]);
  /** Moves to the device location even after another place was searched. */
  const locateMe = useCallback(() => attempt(true), [attempt]);
  const routeLat = initialLocation?.lat;
  const routeLng = initialLocation?.lng;
  const routeLabel = initialLocation?.label;
  useEffect(() => {
    if (routeLat == null || routeLng == null) return;
    const value = fromRoute({
      lat: routeLat,
      lng: routeLng,
      label: routeLabel,
    });
    if (value) selectLocation(value, true);
  }, [routeLat, routeLng, routeLabel, selectLocation]);
  useEffect(() => {
    mounted.current = true;
    if (active) void attempt();
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") void attempt();
    });
    return () => {
      mounted.current = false;
      cancelPending();
      sub.remove();
    };
  }, [attempt, cancelPending, active]);
  return {
    location: owner.current === sessionVersion ? location : null,
    instant,
    focusSignal,
    isLocating,
    error,
    systemUnavailable,
    dismissSystemUnavailable: () => setSystemUnavailable(false),
    selectLocation,
    isDeviceLocation,
    retryLocation,
    locateMe,
    beginSearch: () => {
      editing.current = true;
      cancelPending();
      setIsLocating(false);
      setError(null);
      setSystemUnavailable(false);
    },
  };
}
