import React from "react";
import TestRenderer, { act } from "react-test-renderer";
import { AppState, type AppStateStatus } from "react-native";
jest.mock("../../src/features/explore/utils/geocodingApi", () => ({
  getCachedAddressSuggestions: jest.fn(),
  searchAddressSuggestions: jest.fn(),
  reverseGeocodeAddress: jest.fn(),
}));
jest.mock("../../src/services/permissions/permission.service", () => ({
  checkLocationPermission: jest.fn(),
  ensurePermission: jest.fn(),
}));
jest.mock("../../src/utils/locationService", () => ({
  getCurrentLocation: jest.fn(),
}));
import { useLocationSuggestions } from "../../src/features/explore/hooks/useLocationSuggestions";
import { useExploreLocation } from "../../src/features/explore/useExploreLocation";
import {
  searchAddressSuggestions,
  reverseGeocodeAddress,
} from "../../src/features/explore/utils/geocodingApi";
import {
  checkLocationPermission,
  ensurePermission,
} from "../../src/services/permissions/permission.service";
import { getCurrentLocation } from "../../src/utils/locationService";

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((yes) => {
    resolve = yes;
  });
  return { promise, resolve };
}
let tree: TestRenderer.ReactTestRenderer | undefined;
let suggestions: ReturnType<typeof useLocationSuggestions>;
let location: ReturnType<typeof useExploreLocation>;
function SearchProbe({
  query,
  enabled = true,
}: {
  query: string;
  enabled?: boolean;
}) {
  suggestions = useLocationSuggestions(query, enabled);
  return null;
}
function LocationProbe({
  initial,
  active = true,
}: {
  initial?: { lat: number; lng: number; label?: string };
  active?: boolean;
}) {
  location = useExploreLocation(initial, active);
  return null;
}
import { rememberExploreLocation } from "../../src/features/explore/exploreLocationSession";
import { invalidateAccountSession } from "../../src/services/session/accountSession";
beforeEach(() => {
  rememberExploreLocation(null);
  jest.mocked(ensurePermission).mockReset().mockResolvedValue(true);
  jest.useFakeTimers();
  jest.mocked(searchAddressSuggestions).mockReset();
  jest
    .mocked(checkLocationPermission)
    .mockResolvedValue({ granted: true } as Awaited<
      ReturnType<typeof checkLocationPermission>
    >);
  jest.mocked(getCurrentLocation).mockReset();
  jest.mocked(reverseGeocodeAddress).mockReset().mockResolvedValue("");
});
afterEach(async () => {
  if (tree) await act(async () => tree?.unmount());
  tree = undefined;
  jest.restoreAllMocks();
  jest.useRealTimers();
});

test("immediately invalidates old search results before the next debounce starts", async () => {
  const old = deferred<Awaited<ReturnType<typeof searchAddressSuggestions>>>();
  jest
    .mocked(searchAddressSuggestions)
    .mockReturnValueOnce(old.promise)
    .mockResolvedValueOnce([]);
  await act(async () => {
    tree = TestRenderer.create(<SearchProbe query="London" />);
  });
  await act(async () => {
    await jest.advanceTimersByTimeAsync(300);
  });
  const signal = jest.mocked(searchAddressSuggestions).mock.calls[0][1]?.signal;
  await act(async () => {
    tree!.update(<SearchProbe query="Paris" />);
  });
  await act(async () => {
    old.resolve([
      {
        placeId: "old",
        name: "London",
        formattedAddress: "London",
        location: { latitude: 1, longitude: 1 },
      },
    ]);
  });
  expect(signal?.aborted).toBe(true);
  expect(suggestions.suggestions).toEqual([]);
});
test("clear and unmount abort in-flight suggestions", async () => {
  jest.mocked(searchAddressSuggestions).mockReturnValue(new Promise(() => {}));
  await act(async () => {
    tree = TestRenderer.create(<SearchProbe query="London" />);
  });
  await act(async () => {
    await jest.advanceTimersByTimeAsync(300);
  });
  const signal = jest.mocked(searchAddressSuggestions).mock.calls[0][1]?.signal;
  await act(async () => {
    tree!.update(<SearchProbe query="" />);
  });
  expect(signal?.aborted).toBe(true);
  expect(suggestions.isLoading).toBe(false);
});
test("rate-limit errors remain errors instead of no matches", async () => {
  jest
    .mocked(searchAddressSuggestions)
    .mockRejectedValue(new Error("Search is busy"));
  await act(async () => {
    tree = TestRenderer.create(<SearchProbe query="London" />);
  });
  await act(async () => {
    await jest.advanceTimersByTimeAsync(300);
  });
  expect(suggestions.error).toBe("Search is busy");
  expect(suggestions.isLoading).toBe(false);
});
test("late GPS cannot overwrite manual selection", async () => {
  const gps = deferred<Awaited<ReturnType<typeof getCurrentLocation>>>();
  jest.mocked(getCurrentLocation).mockReturnValue(gps.promise);
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  await act(async () => {
    location.selectLocation({ latitude: 2, longitude: 3, label: "Chosen" });
  });
  await act(async () => {
    gps.resolve({ latitude: 8, longitude: 9 });
  });
  expect(location.location?.label).toBe("Chosen");
  expect(location.instant).toBe(false);
  expect(location.isLocating).toBe(false);
});
test("GPS resume events are deduplicated while a fix is pending", async () => {
  let resume: ((state: AppStateStatus) => void) | undefined;
  jest
    .spyOn(AppState, "addEventListener")
    .mockImplementation((_event, callback) => {
      resume = callback;
      return { remove: jest.fn() };
    });
  jest.mocked(getCurrentLocation).mockReturnValue(new Promise(() => {}));
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  await act(async () => {
    resume?.("active");
    resume?.("active");
  });
  expect(getCurrentLocation).toHaveBeenCalledTimes(1);
});
test("new custom route coordinates update an already mounted screen", async () => {
  await act(async () => {
    tree = TestRenderer.create(
      <LocationProbe initial={{ lat: 1, lng: 2, label: "First" }} />
    );
  });
  await act(async () => {
    tree!.update(
      <LocationProbe initial={{ lat: 3, lng: 4, label: "Second" }} />
    );
  });
  expect(location.location).toEqual({
    latitude: 3,
    longitude: 4,
    label: "Second",
  });
  expect(getCurrentLocation).not.toHaveBeenCalled();
});
test("GPS timeout has a recoverable error rather than an empty-search result", async () => {
  jest.mocked(getCurrentLocation).mockRejectedValue({ code: 3 });
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  expect(location.location).toBeNull();
  expect(location.isLocating).toBe(false);
  expect(location.error).toContain("Retry");
});
test("asking for the current location replaces a searched place with the device location", async () => {
  jest.mocked(getCurrentLocation).mockResolvedValue({
    latitude: 28.4,
    longitude: 79.4,
  } as Awaited<ReturnType<typeof getCurrentLocation>>);
  await act(async () => {
    tree = TestRenderer.create(
      <LocationProbe initial={{ lat: 59.3, lng: 18, label: "Stockholm" }} />
    );
  });
  // The automatic lookup stays out of the way once a place was picked.
  expect(getCurrentLocation).not.toHaveBeenCalled();
  await act(async () => {
    expect(await location.retryLocation()).toBeNull();
  });
  expect(ensurePermission).toHaveBeenCalledWith("location", false);
  expect(location.location).toEqual({
    latitude: 28.4,
    longitude: 79.4,
    label: "Current Location",
  });
  // A first lookup opens the map there; this one lets the map glide.
  expect(location.instant).toBe(false);
});
test("when the device location cannot be read the caller is told why and the place stays", async () => {
  await act(async () => {
    tree = TestRenderer.create(
      <LocationProbe initial={{ lat: 59.3, lng: 18, label: "Stockholm" }} />
    );
  });
  jest
    .mocked(checkLocationPermission)
    .mockResolvedValue({ granted: false } as Awaited<
      ReturnType<typeof checkLocationPermission>
    >);
  let failure: Awaited<ReturnType<typeof location.locateMe>> = null;
  await act(async () => {
    failure = await location.locateMe();
  });
  expect(failure).toMatchObject({ permissionOff: true, systemOff: false });
  expect(location.location?.label).toBe("Stockholm");
  // The phone's own location switch is off.
  jest
    .mocked(checkLocationPermission)
    .mockResolvedValue({ granted: true } as Awaited<
      ReturnType<typeof checkLocationPermission>
    >);
  jest.mocked(getCurrentLocation).mockRejectedValue({ code: 2 });
  await act(async () => {
    failure = await location.locateMe();
  });
  expect(failure).toMatchObject({ permissionOff: false, systemOff: true });
  expect(location.systemUnavailable).toBe(true);
  expect(location.location?.label).toBe("Stockholm");
});
test("a search made while the device location is being read wins", async () => {
  const slow = deferred<Awaited<ReturnType<typeof getCurrentLocation>>>();
  jest.mocked(getCurrentLocation).mockReturnValue(slow.promise);
  await act(async () => {
    tree = TestRenderer.create(
      <LocationProbe initial={{ lat: 59.3, lng: 18, label: "Stockholm" }} />
    );
  });
  let pending!: ReturnType<typeof location.locateMe>;
  await act(async () => {
    pending = location.locateMe();
  });
  await act(async () => {
    location.selectLocation({
      latitude: 51.5,
      longitude: -0.1,
      label: "London",
    });
  });
  await act(async () => {
    slow.resolve({ latitude: 28.4, longitude: 79.4 } as Awaited<
      ReturnType<typeof getCurrentLocation>
    >);
    await pending;
  });
  expect(location.location?.label).toBe("London");
});

const device = (latitude: number, longitude: number) =>
  ({ latitude, longitude } as Awaited<ReturnType<typeof getCurrentLocation>>);

test("the device location shows at once and takes its place name when that arrives", async () => {
  const name = deferred<string>();
  jest.mocked(getCurrentLocation).mockResolvedValue(device(28.4, 79.4));
  jest.mocked(reverseGeocodeAddress).mockReturnValue(name.promise);
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  // The map and list can start before the name is known.
  expect(location.location).toEqual({
    latitude: 28.4,
    longitude: 79.4,
    label: "Current Location",
  });
  expect(location.isDeviceLocation).toBe(true);
  await act(async () => {
    name.resolve("Bareilly, Uttar Pradesh");
    await name.promise;
  });
  expect(location.location).toEqual({
    latitude: 28.4,
    longitude: 79.4,
    label: "Bareilly, Uttar Pradesh",
  });
  expect(reverseGeocodeAddress).toHaveBeenCalledWith(28.4, 79.4);
});
test("a place picked by the user is not the device location", async () => {
  await act(async () => {
    tree = TestRenderer.create(
      <LocationProbe initial={{ lat: 59.3, lng: 18, label: "Stockholm" }} />
    );
  });
  expect(location.isDeviceLocation).toBe(false);
  jest.mocked(getCurrentLocation).mockResolvedValue(device(28.4, 79.4));
  await act(async () => {
    await location.locateMe();
  });
  expect(location.isDeviceLocation).toBe(true);
  await act(async () => {
    location.selectLocation({
      latitude: 51.5,
      longitude: -0.1,
      label: "London",
    });
  });
  expect(location.isDeviceLocation).toBe(false);
});
test("a place name that arrives after another place was chosen is dropped", async () => {
  const name = deferred<string>();
  jest.mocked(getCurrentLocation).mockResolvedValue(device(28.4, 79.4));
  jest.mocked(reverseGeocodeAddress).mockReturnValue(name.promise);
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  await act(async () => {
    location.selectLocation({
      latitude: 51.5,
      longitude: -0.1,
      label: "London",
    });
  });
  await act(async () => {
    name.resolve("Bareilly, Uttar Pradesh");
    await name.promise;
  });
  expect(location.location?.label).toBe("London");
});
test("when the place name cannot be found the device location keeps its placeholder", async () => {
  jest.mocked(getCurrentLocation).mockResolvedValue(device(28.4, 79.4));
  jest.mocked(reverseGeocodeAddress).mockRejectedValue(new Error("busy"));
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  expect(location.location?.label).toBe("Current Location");
  jest.mocked(reverseGeocodeAddress).mockResolvedValue("");
  await act(async () => {
    await location.locateMe();
  });
  expect(location.location?.label).toBe("Current Location");
});
test("asking for the current location again at the same spot reuses the name", async () => {
  jest.mocked(getCurrentLocation).mockResolvedValue(device(28.4, 79.4));
  jest
    .mocked(reverseGeocodeAddress)
    .mockResolvedValue("Bareilly, Uttar Pradesh");
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  expect(location.location?.label).toBe("Bareilly, Uttar Pradesh");
  await act(async () => {
    await location.locateMe();
  });
  expect(location.location?.label).toBe("Bareilly, Uttar Pradesh");
  expect(reverseGeocodeAddress).toHaveBeenCalledTimes(1);
});
test("asking for the current location again at the same spot still asks the map to move", async () => {
  jest.mocked(getCurrentLocation).mockResolvedValue(device(28.4, 79.4));
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  const before = location.focusSignal;
  expect(before).toBeGreaterThan(0);
  await act(async () => {
    await location.locateMe();
  });
  expect(location.location?.latitude).toBe(28.4);
  expect(location.location?.longitude).toBe(79.4);
  expect(location.focusSignal).toBeGreaterThan(before);
});
test("shows the last known fix at once, then glides to a fresh fix far enough away", async () => {
  const fresh = deferred<Awaited<ReturnType<typeof getCurrentLocation>>>();
  jest
    .mocked(getCurrentLocation)
    .mockResolvedValueOnce({
      latitude: 10,
      longitude: 20,
      timestamp: Date.now() - 60 * 60 * 1000,
    })
    .mockReturnValueOnce(fresh.promise);
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  expect(location.location).toMatchObject({ latitude: 10, longitude: 20 });
  expect(location.isLocating).toBe(false);
  expect(location.instant).toBe(true);
  expect(jest.mocked(getCurrentLocation).mock.calls[0][0]).toMatchObject({
    maximumAge: 24 * 60 * 60 * 1000,
  });
  await act(async () => {
    fresh.resolve({ latitude: 10.1, longitude: 20 });
  });
  expect(location.location).toMatchObject({ latitude: 10.1, longitude: 20 });
  expect(location.instant).toBe(false);
});
test("a fresh fix close to the shown one, or a recent last-known fix, does not move the map", async () => {
  jest
    .mocked(getCurrentLocation)
    .mockResolvedValueOnce({
      latitude: 10,
      longitude: 20,
      timestamp: Date.now() - 60 * 60 * 1000,
    })
    .mockResolvedValueOnce({ latitude: 10.001, longitude: 20 });
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  expect(location.location).toMatchObject({ latitude: 10, longitude: 20 });
  expect(getCurrentLocation).toHaveBeenCalledTimes(2);
  await act(async () => tree?.unmount());
  jest
    .mocked(getCurrentLocation)
    .mockReset()
    .mockResolvedValueOnce({
      latitude: 5,
      longitude: 6,
      timestamp: Date.now() - 60 * 1000,
    });
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  expect(location.location).toMatchObject({ latitude: 5, longitude: 6 });
  expect(getCurrentLocation).toHaveBeenCalledTimes(1);
});
test("refinement is dropped when the user picks a place meanwhile", async () => {
  const fresh = deferred<Awaited<ReturnType<typeof getCurrentLocation>>>();
  jest
    .mocked(getCurrentLocation)
    .mockResolvedValueOnce({ latitude: 10, longitude: 20, timestamp: 0 })
    .mockReturnValueOnce(fresh.promise);
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  await act(async () => {
    location.selectLocation({ latitude: 2, longitude: 3, label: "Chosen" });
  });
  await act(async () => {
    fresh.resolve({ latitude: 40, longitude: 50 });
  });
  expect(location.location?.label).toBe("Chosen");
});
test("without a last known fix it waits for a fresh one", async () => {
  jest
    .mocked(getCurrentLocation)
    .mockRejectedValueOnce({ code: 3, message: "Location request timed out" })
    .mockResolvedValueOnce({ latitude: 7, longitude: 8 });
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  expect(location.location).toMatchObject({ latitude: 7, longitude: 8 });
  expect(jest.mocked(getCurrentLocation).mock.calls[1][0]).toMatchObject({
    maximumAge: 5 * 60 * 1000,
    timeout: 8000,
  });
});

test("a searched place survives leaving Explore and avoids GPS on reentry", async () => {
  jest.mocked(getCurrentLocation).mockReturnValue(new Promise(() => {}));
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  await act(async () =>
    location.selectLocation({
      latitude: 47.6,
      longitude: -122.3,
      label: "Seattle",
    })
  );
  await act(async () => tree?.unmount());
  jest.mocked(getCurrentLocation).mockClear();
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  expect(location.location?.label).toBe("Seattle");
  expect(getCurrentLocation).not.toHaveBeenCalled();
  expect(location.isLocating).toBe(false);
});
test("a remembered search never crosses account sessions", async () => {
  rememberExploreLocation({
    latitude: 47.6,
    longitude: -122.3,
    label: "Seattle",
  });
  invalidateAccountSession();
  jest.mocked(getCurrentLocation).mockReturnValue(new Promise(() => {}));
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  expect(location.location).toBeNull();
  expect(getCurrentLocation).toHaveBeenCalledTimes(1);
});
test("starting a typed search cancels a pending device fix and its later refinement", async () => {
  const pending = deferred<Awaited<ReturnType<typeof getCurrentLocation>>>();
  jest.mocked(getCurrentLocation).mockReturnValue(pending.promise);
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  await act(async () => location.beginSearch());
  await act(async () => pending.resolve({ latitude: 1, longitude: 2 }));
  expect(location.location).toBeNull();
  expect(location.error).toBeNull();
  expect(location.isLocating).toBe(false);
});

test("a late location failure after opening another screen cannot publish an alert", async () => {
  let fail!: (error: unknown) => void;
  jest.mocked(getCurrentLocation).mockReturnValue(
    new Promise((_resolve, reject) => {
      fail = reject;
    })
  );
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  await act(async () => tree!.update(<LocationProbe active={false} />));
  await act(async () => fail({ code: 2, message: "Unavailable" }));
  expect(location.error).toBeNull();
  expect(location.systemUnavailable).toBe(false);
});
test("an account transition clears the mounted screen's remembered place too", async () => {
  rememberExploreLocation({
    latitude: 47.6,
    longitude: -122.3,
    label: "Seattle",
  });
  jest.mocked(getCurrentLocation).mockReturnValue(new Promise(() => {}));
  await act(async () => {
    tree = TestRenderer.create(<LocationProbe />);
  });
  expect(location.location?.label).toBe("Seattle");
  invalidateAccountSession();
  await act(async () => tree!.update(<LocationProbe />));
  expect(location.location).toBeNull();
  expect(getCurrentLocation).toHaveBeenCalledTimes(1);
});

test("an explicit permission retry cannot move the map after a manual place was picked", async () => {
  const permission = deferred<boolean>();
  jest.mocked(ensurePermission).mockReturnValue(permission.promise);
  await act(async () => {
    tree = TestRenderer.create(
      <LocationProbe initial={{ lat: 1, lng: 2, label: "Chosen" }} />
    );
  });
  let retry!: ReturnType<typeof location.retryLocation>;
  await act(async () => {
    retry = location.retryLocation();
  });
  await act(async () =>
    location.selectLocation({
      latitude: 47.6,
      longitude: -122.3,
      label: "Seattle",
    })
  );
  await act(async () => {
    permission.resolve(true);
    await retry;
  });
  expect(location.location?.label).toBe("Seattle");
  expect(getCurrentLocation).not.toHaveBeenCalled();
});

test("a denied explicit retry stays inline and does not ask the permission helper for a blocking alert", async () => {
  jest.mocked(ensurePermission).mockResolvedValue(false);
  await act(async () => {
    tree = TestRenderer.create(
      <LocationProbe initial={{ lat: 1, lng: 2, label: "Chosen" }} />
    );
  });
  await act(async () => {
    await location.retryLocation();
  });
  expect(ensurePermission).toHaveBeenCalledWith("location", false);
  expect(getCurrentLocation).not.toHaveBeenCalled();
  expect(location.location?.label).toBe("Chosen");
  expect(location.error).toContain("Location access is off");
});
