import {
  mapQueries,
  radiusBoundingBoxes,
  validateMapGeoJSON,
  mergeMapGeoJSON,
} from "@/features/explore/services/exploreGeoJSON";
import {
  cardsForMapSelection,
  selectionPanelLoading,
  selectionTabCounts,
  shouldMoveSelectionToOtherTab,
  shouldTopUpSelection,
} from "@/features/explore/exploreSelection";
import type {
  ExploreArchetypeCard,
  ExploreMapGeoJSON,
} from "@/features/explore/services/explore.api.types";
const body = { location: { lat: 0, lng: 0 }, radius: 100 };
const point = (id: string, coordinates = [0, 0], birdType = ["Seabird"]) => ({
  type: "Feature" as const,
  id,
  geometry: { type: "Point" as const, coordinates },
  properties: { id, birdsLifeId: "123", birdType },
});
const collection = (
  ...features: ExploreMapGeoJSON["features"]
): ExploreMapGeoJSON => ({ type: "FeatureCollection", features });
test("rejects missing BirdLife identifiers and drops invalid coordinates", () => {
  expect(
    validateMapGeoJSON(collection(point("valid"), point("invalid", [200, 100])))
      .features
  ).toHaveLength(1);
  expect(() =>
    validateMapGeoJSON({
      type: "FeatureCollection",
      features: [{ ...point("a"), properties: { gbifId: "123" } }],
    })
  ).toThrow("identifiers");
});
test("handles the date line with two ordered bounding boxes", () => {
  const boxes = radiusBoundingBoxes({ lat: 0, lng: 179.99 }, 100);
  expect(boxes).toHaveLength(2);
  boxes.forEach((box) => {
    const [west, , east] = box.split(",").map(Number);
    expect(west).toBeLessThan(east);
  });
});
test("map trait filters preserve OR values for array bird types and deduplicate observations", () => {
  const a = point("a"),
    b = point("b", [0, 0], ["Owl"]),
    outside = point("far", [20, 20]);
  const merged = mergeMapGeoJSON([collection(a, b, outside), collection(a)], {
    ...body,
    birdType: ["Seabird", "Waterfowl"],
  });
  expect(merged.features.map((f) => f.id)).toEqual(["a"]);
});
test("habitat filters become scalar requests and always include explicit bounds", () => {
  const queries = mapQueries({ ...body, habitat: ["Forest", "Wetland"] });
  expect(queries).toHaveLength(2);
  expect(queries.map((q) => q.habitat)).toEqual(["Forest", "Wetland"]);
  queries.forEach((query) => expect(query.bbox).toBeTruthy());
});
test("the area panel stays on its spinner only while the group is still being read", () => {
  expect(
    selectionPanelLoading({
      pending: true,
      hasSelection: false,
      listUsable: true,
      matchedCards: 0,
      fetching: false,
      topUpPending: false,
    })
  ).toBe(true);
  expect(
    selectionPanelLoading({
      pending: false,
      hasSelection: true,
      listUsable: true,
      matchedCards: 2,
      fetching: true,
      topUpPending: false,
    })
  ).toBe(false);
});

test("a picked group is counted on Spotted Now and Year-round, not as the whole area", () => {
  const matched = [
    { isSpottedNow: true },
    { isSpottedNow: true },
    { isSpottedNow: false },
  ];
  expect(
    selectionTabCounts({ selectedCount: 3, matched, complete: true })
  ).toEqual({
    yearRoundCount: 3,
    spottedNowCount: 2,
    spottedNowExact: true,
  });
  expect(
    selectionTabCounts({
      selectedCount: 8,
      matched: [{ isSpottedNow: true }],
      complete: false,
    }).spottedNowExact
  ).toBe(false);
  expect(
    shouldTopUpSelection({
      selectedCount: 8,
      matchedCount: 1,
      hasMore: true,
      busy: false,
      failed: false,
      pagesLoaded: 0,
    })
  ).toBe(true);
  expect(
    shouldMoveSelectionToOtherTab({
      selectedCount: 4,
      matchedCount: 0,
      hasMore: false,
      busy: false,
      failed: false,
      pagesLoaded: 0,
      alreadyMoved: false,
      otherTabCount: 6,
    })
  ).toBe(true);
  expect(
    shouldMoveSelectionToOtherTab({
      selectedCount: 4,
      matchedCount: 1,
      hasMore: false,
      busy: false,
      failed: false,
      pagesLoaded: 0,
      alreadyMoved: false,
      otherTabCount: 6,
    })
  ).toBe(false);
});

test("map observations match list species by BirdLife ID rather than observation or archetype ID", () => {
  const cards = [
    { archetypeId: "123", birdsLifeId: "other" },
    { archetypeId: "archetype", birdsLifeId: "123" },
  ] as ExploreArchetypeCard[];
  expect(cardsForMapSelection(cards, new Set(["123"]))).toEqual([cards[1]]);
});

test("a nonempty response with no usable coordinates is an error, not an empty area", () => {
  expect(() =>
    validateMapGeoJSON(collection(point("invalid", [200, 100])))
  ).toThrow("no usable observations");
});
