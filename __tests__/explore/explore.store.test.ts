jest.mock("@/features/explore/services/explore.service", () => ({
  exploreService: {
    fetchExploreNearYou: jest.fn(),
    fetchExploreMap: jest.fn(),
  },
}));
jest.mock("@/features/explore/content/explore.config", () => ({
  ...jest.requireActual("@/features/explore/content/explore.config"),
  EXPLORE: { SEARCH_RADIUS_KM: 5 },
}));
import { useExploreStore } from "../../src/features/explore/explore.store";
import { exploreService } from "@/features/explore/services/explore.service";

const fetchExplore = jest.mocked(exploreService.fetchExploreNearYou);
type Result = Awaited<ReturnType<typeof exploreService.fetchExploreNearYou>>;
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}
const result = (id = "one", pageNo = 1): Result => ({
  data: [{ archetypeId: id, isWishlisted: false } as Result["data"][number]],
  tabs: { spottedNowCount: 40, yearRoundCount: 40 },
  pagination: { pageNo, pageSize: 20, totalCount: 40 },
});
const flush = () => jest.advanceTimersByTimeAsync(0);
async function prime() {
  fetchExplore.mockResolvedValueOnce(result());
  const request = useExploreStore.getState().searchLocation({ lat: 1, lng: 1 });
  await flush();
  await request;
}

beforeEach(() => {
  jest.useFakeTimers();
  useExploreStore.getState().reset();
  fetchExplore.mockReset();
  jest
    .mocked(exploreService.fetchExploreMap)
    .mockReset()
    .mockResolvedValue({ type: "FeatureCollection", features: [] });
});
afterEach(() => {
  useExploreStore.getState().reset();
  jest.useRealTimers();
});

test("location changes invalidate a pending tab and settle its caller", async () => {
  await prime();
  const tab = useExploreStore.getState().setTab("yearRound");
  fetchExplore.mockResolvedValueOnce(result("new-location"));
  const search = useExploreStore.getState().searchLocation({ lat: 2, lng: 2 });
  await flush();
  await search;
  await tab;
  await jest.advanceTimersByTimeAsync(300);
  expect(fetchExplore).toHaveBeenCalledTimes(2);
  expect(fetchExplore.mock.calls[1][0].location).toEqual({ lat: 2, lng: 2 });
  expect(useExploreStore.getState().data[0].archetypeId).toBe("new-location");
});

test("reset rejects late completions and aborts transport", async () => {
  const old = deferred<Result>();
  fetchExplore.mockReturnValueOnce(old.promise);
  const search = useExploreStore.getState().searchLocation({ lat: 1, lng: 1 });
  await flush();
  const signal = fetchExplore.mock.calls[0][2]!;
  useExploreStore.getState().reset();
  old.resolve(result("old-account"));
  await search;
  expect(signal.aborted).toBe(true);
  expect(useExploreStore.getState().searchedLocation).toBeNull();
  expect(useExploreStore.getState().data).toEqual([]);
});
test("tab debounce immediately blocks pagination and old-tab completions", async () => {
  await prime();
  const old = deferred<Result>();
  fetchExplore.mockReturnValueOnce(old.promise);
  const search = useExploreStore.getState().retry();
  await flush();
  const tab = useExploreStore.getState().setTab("yearRound");
  expect(useExploreStore.getState().isLoading).toBe(true);
  await useExploreStore.getState().loadMore();
  old.resolve(result("old-tab"));
  await search;
  expect(useExploreStore.getState().data).toEqual([]);
  fetchExplore.mockResolvedValueOnce(result("year-round"));
  await jest.advanceTimersByTimeAsync(300);
  await tab;
  expect(fetchExplore.mock.calls[2][1]).toMatchObject({
    tab: "yearRound",
    pageNo: 1,
  });
});
test("rapid tab callers settle and reuse the fresh original tab", async () => {
  await prime();
  const first = useExploreStore.getState().setTab("yearRound");
  const second = useExploreStore.getState().setTab("growingNow");
  fetchExplore.mockResolvedValueOnce(result());
  await jest.advanceTimersByTimeAsync(300);
  await Promise.all([first, second]);
  expect(fetchExplore).toHaveBeenCalledTimes(1);
});
test("identical locations, active tabs and equivalent filters do not refetch", async () => {
  await prime();
  await useExploreStore.getState().searchLocation({ lat: 1, lng: 1 });
  await useExploreStore.getState().setTab("growingNow");
  await useExploreStore.getState().applyFilters({ birdSize: [] });
  expect(fetchExplore).toHaveBeenCalledTimes(1);
});
test("a failed replacement cannot display old cards or sightings", async () => {
  await prime();
  fetchExplore.mockRejectedValueOnce(new Error("Network unavailable"));
  const search = useExploreStore.getState().searchLocation({ lat: 2, lng: 2 });
  await flush();
  await search;
  expect(useExploreStore.getState()).toMatchObject({
    data: [],
    isLoading: false,
    hasSearched: true,
    error: "Network unavailable",
  });
});
test("pagination deduplicates overlapping archetypes", async () => {
  await prime();
  fetchExplore.mockResolvedValueOnce(result("one", 2));
  await useExploreStore.getState().loadMore();
  expect(useExploreStore.getState().data).toHaveLength(1);
});
test("invalid coordinates never reach the API and genuine 0,0 is accepted", async () => {
  await useExploreStore.getState().searchLocation({ lat: 100, lng: 1 });
  expect(fetchExplore).not.toHaveBeenCalled();
  fetchExplore.mockResolvedValueOnce(result());
  const request = useExploreStore.getState().searchLocation({ lat: 0, lng: 0 });
  await flush();
  await request;
  expect(fetchExplore).toHaveBeenCalledTimes(1);
});

const mapResult = (id: string) => ({
  type: "FeatureCollection" as const,
  features: [
    {
      type: "Feature" as const,
      id,
      geometry: { type: "Point" as const, coordinates: [1, 1] },
      properties: { id, birdsLifeId: "123" },
    },
  ],
});
test("map failure does not hide successful cards; map retry leaves pagination alone", async () => {
  jest
    .mocked(exploreService.fetchExploreMap)
    .mockRejectedValueOnce(new Error("Map offline"));
  await prime();
  expect(useExploreStore.getState().error).toBeNull();
  expect(useExploreStore.getState().data).toHaveLength(1);
  expect(useExploreStore.getState().mapDataError).toBe("Map offline");
  jest
    .mocked(exploreService.fetchExploreMap)
    .mockResolvedValueOnce(mapResult("retry"));
  await useExploreStore.getState().retryMap();
  expect(useExploreStore.getState().geoJSON.features[0].id).toBe("retry");
  expect(fetchExplore).toHaveBeenCalledTimes(1);
  expect(useExploreStore.getState().mapDataError).toBeNull();
});
test("map has independent seasonal datasets and tab switching loads the matching source", async () => {
  jest
    .mocked(exploreService.fetchExploreMap)
    .mockResolvedValueOnce(mapResult("all-activity"));
  await prime();
  fetchExplore.mockResolvedValueOnce(result("next", 2));
  await useExploreStore.getState().loadMore();
  fetchExplore.mockResolvedValueOnce(result("year"));
  const tab = useExploreStore.getState().setTab("yearRound");
  await jest.advanceTimersByTimeAsync(300);
  await tab;
  expect(exploreService.fetchExploreMap).toHaveBeenCalledTimes(2);
  expect(
    jest.mocked(exploreService.fetchExploreMap).mock.calls.at(-1)?.[2]
  ).toBe("yearRound");
});
test("late map results cannot overwrite a new location or repopulate a reset session", async () => {
  const old = deferred<ReturnType<typeof mapResult>>();
  jest
    .mocked(exploreService.fetchExploreMap)
    .mockReturnValueOnce(old.promise)
    .mockResolvedValueOnce(mapResult("new"));
  await prime();
  const signal = jest.mocked(exploreService.fetchExploreMap).mock.calls[0][1]!;
  fetchExplore.mockResolvedValueOnce(result("new"));
  const search = useExploreStore.getState().searchLocation({ lat: 2, lng: 2 });
  await flush();
  await search;
  expect(signal.aborted).toBe(true);
  old.resolve(mapResult("old"));
  await flush();
  expect(useExploreStore.getState().geoJSON.features[0].id).toBe("new");
  const after = deferred<ReturnType<typeof mapResult>>();
  jest
    .mocked(exploreService.fetchExploreMap)
    .mockReturnValueOnce(after.promise);
  const request = useExploreStore.getState().retryMap();
  useExploreStore.getState().reset();
  after.resolve(mapResult("after-reset"));
  await request;
  expect(useExploreStore.getState().geoJSON.features).toEqual([]);
});
test("filter changes invalidate map data and retain strict filter arrays for the service", async () => {
  await prime();
  jest
    .mocked(exploreService.fetchExploreMap)
    .mockResolvedValueOnce(mapResult("filtered"));
  fetchExplore.mockResolvedValueOnce(result());
  const request = useExploreStore
    .getState()
    .applyFilters({ birdSize: ["toxic", "edible"] });
  await flush();
  await request;
  expect(
    jest.mocked(exploreService.fetchExploreMap).mock.calls[1][0]
  ).toMatchObject({ radius: 5, birdSize: ["edible", "toxic"] });
});

test("map filters preserve card pagination and retry retains committed map filters", async () => {
  await prime();
  const before = useExploreStore.getState().data;
  await useExploreStore.getState().applyFilters({ birdType: ["Seabird"] });
  expect(fetchExplore).toHaveBeenCalledTimes(1);
  expect(useExploreStore.getState().data).toBe(before);
  await useExploreStore.getState().retryMap();
  expect(exploreService.fetchExploreMap).toHaveBeenLastCalledWith(
    expect.objectContaining({ birdType: ["Seabird"] }),
    expect.anything(),
    "growingNow",
    undefined
  );
});
test("duplicate-only pages stop pagination even if the page number advances", async () => {
  await prime();
  fetchExplore.mockResolvedValueOnce(result("one", 2));
  await useExploreStore.getState().loadMore();
  await useExploreStore.getState().loadMore();
  expect(fetchExplore).toHaveBeenCalledTimes(2);
});

test("expired queries revalidate both endpoints and cached maps keep their original age", async () => {
  await prime();
  await jest.advanceTimersByTimeAsync(120000);
  fetchExplore.mockResolvedValueOnce(result("elsewhere"));
  await useExploreStore.getState().searchLocation({ lat: 2, lng: 2 });
  await useExploreStore.getState().searchLocation({ lat: 1, lng: 1 });
  expect(exploreService.fetchExploreMap).toHaveBeenCalledTimes(2);
  await jest.advanceTimersByTimeAsync(60001);
  fetchExplore.mockResolvedValueOnce(result("fresh"));
  await useExploreStore.getState().searchLocation({ lat: 1, lng: 1 });
  expect(exploreService.fetchExploreMap).toHaveBeenCalledTimes(3);
  expect(fetchExplore).toHaveBeenCalledTimes(3);
});

test("failed page two retries page two and retains loaded cards", async () => {
  await prime();
  fetchExplore.mockRejectedValueOnce(new Error("offline"));
  await useExploreStore.getState().loadMore();
  const pending = deferred<Result>();
  fetchExplore.mockReturnValueOnce(pending.promise);
  const retry = useExploreStore.getState().retry();
  expect(useExploreStore.getState().data[0].archetypeId).toBe("one");
  expect(fetchExplore.mock.calls.map(([, query]) => query?.pageNo)).toEqual([
    1, 2, 2,
  ]);
  pending.resolve(result("two", 2));
  await retry;
  expect(
    useExploreStore.getState().data.map((card) => card.archetypeId)
  ).toEqual(["one", "two"]);
});

test("stalled pagination preserves backend totals instead of inventing completion", async () => {
  await prime();
  fetchExplore.mockResolvedValueOnce(result("one", 2));
  await useExploreStore.getState().loadMore();
  expect(useExploreStore.getState().pagination?.totalCount).toBe(40);
  expect(useExploreStore.getState().paginationStalled).toBe(true);
  await useExploreStore.getState().loadMore();
  expect(fetchExplore).toHaveBeenCalledTimes(2);
});

test("continuation pages belong to their exact first-page snapshot", async () => {
  await prime();
  await jest.advanceTimersByTimeAsync(120000);
  fetchExplore.mockResolvedValueOnce(result("old-two", 2));
  await useExploreStore.getState().loadMore();
  await jest.advanceTimersByTimeAsync(60001);
  fetchExplore.mockResolvedValueOnce(result("new-one"));
  await useExploreStore.getState().searchLocation({ lat: 1, lng: 1 });
  fetchExplore.mockResolvedValueOnce(result("new-two", 2));
  await useExploreStore.getState().loadMore();
  expect(fetchExplore.mock.calls.map(([, query]) => query?.pageNo)).toEqual([
    1, 2, 1, 2,
  ]);
  expect(
    useExploreStore.getState().data.map((card) => card.archetypeId)
  ).toEqual(["new-one", "new-two"]);
});

test("screen re-entry can reuse scoped geography but never private list snapshots", async () => {
  useExploreStore.getState().setCacheScope("account-a");
  await prime();
  useExploreStore.getState().reset(true);
  fetchExplore.mockResolvedValueOnce(result("new-list"));
  await useExploreStore.getState().searchLocation({ lat: 1, lng: 1 });
  expect(exploreService.fetchExploreMap).toHaveBeenCalledTimes(1);
  expect(fetchExplore).toHaveBeenCalledTimes(2);
  useExploreStore.getState().setCacheScope("account-b");
  fetchExplore.mockResolvedValueOnce(result("b"));
  await useExploreStore.getState().searchLocation({ lat: 1, lng: 1 });
  expect(exploreService.fetchExploreMap).toHaveBeenCalledTimes(2);
});

test("wishlist invalidation prevents a late result from refilling private caches", async () => {
  const pending = deferred<Result>();
  fetchExplore.mockReturnValueOnce(pending.promise);
  const request = useExploreStore.getState().searchLocation({ lat: 1, lng: 1 });
  const {
    useWishlistInvalidationStore,
  } = require("../../src/features/collection/wishlistInvalidation.store");
  useWishlistInvalidationStore.getState().invalidate();
  pending.resolve(result("stale-flags"));
  await request;
  fetchExplore.mockResolvedValueOnce(result("new-flags"));
  await useExploreStore.getState().searchLocation({ lat: 1, lng: 1 });
  expect(fetchExplore).toHaveBeenCalledTimes(2);
});

test("refresh bypasses both caches without dropping current cards", async () => {
  await prime();
  const pending = deferred<Result>();
  fetchExplore.mockReturnValueOnce(pending.promise);
  const request = useExploreStore.getState().refresh();
  expect(useExploreStore.getState().data[0].archetypeId).toBe("one");
  expect(exploreService.fetchExploreMap).toHaveBeenCalledTimes(2);
  pending.resolve(result("fresh"));
  await request;
  expect(useExploreStore.getState().data[0].archetypeId).toBe("fresh");
});

test("list dispatch starts before map-loading publication", async () => {
  const calls: number[] = [];
  const stop = useExploreStore.subscribe((state, previous) => {
    if (state.isMapDataLoading && !previous.isMapDataLoading)
      calls.push(fetchExplore.mock.calls.length);
  });
  await prime();
  stop();
  expect(calls).toEqual([1]);
});

test("session invalidation rejects late list/map responses before logout cleanup completes", async () => {
  const list = deferred<Result>();
  const map = deferred<ReturnType<typeof mapResult>>();
  fetchExplore.mockReturnValueOnce(list.promise);
  jest.mocked(exploreService.fetchExploreMap).mockReturnValueOnce(map.promise);
  const request = useExploreStore.getState().searchLocation({ lat: 1, lng: 1 });
  require("../../src/services/session/accountSession").invalidateAccountSession();
  list.resolve(result("old-account"));
  map.resolve(mapResult("old-map"));
  await request;
  await flush();
  expect(useExploreStore.getState().data).toEqual([]);
  expect(useExploreStore.getState().geoJSON.features).toEqual([]);
});

test("map-only filters applied during tab debounce cannot be overwritten by the old tab's map", async () => {
  await prime();
  const tab = useExploreStore.getState().setTab("yearRound");
  await useExploreStore.getState().applyFilters({ birdType: ["Seabird"] });
  fetchExplore.mockResolvedValueOnce(result("year"));
  await jest.advanceTimersByTimeAsync(300);
  await tab;
  expect(exploreService.fetchExploreMap).toHaveBeenCalledTimes(2);
  expect(
    jest.mocked(exploreService.fetchExploreMap).mock.calls.at(-1)?.[0].birdType
  ).toEqual(["Seabird"]);
  expect(fetchExplore).toHaveBeenCalledTimes(2);
});

test("a completed tab round trip reuses cards and map with no HTTP reads", async () => {
  await prime();
  fetchExplore.mockResolvedValueOnce(result("year"));
  const year = useExploreStore.getState().setTab("yearRound");
  await jest.advanceTimersByTimeAsync(300);
  await year;
  await useExploreStore.getState().setTab("growingNow");
  expect(fetchExplore).toHaveBeenCalledTimes(2);
  expect(exploreService.fetchExploreMap).toHaveBeenCalledTimes(2);
  expect(useExploreStore.getState().data[0].archetypeId).toBe("one");
});
test("coordinate object property order cannot cause a cache miss", async () => {
  await prime();
  await useExploreStore.getState().searchLocation({ lng: 1, lat: 1 });
  expect(fetchExplore).toHaveBeenCalledTimes(1);
  expect(exploreService.fetchExploreMap).toHaveBeenCalledTimes(1);
});
