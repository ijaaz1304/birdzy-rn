import React from "react";
import TestRenderer, { act } from "react-test-renderer";
import { StyleSheet, TouchableOpacity, View } from "react-native";

let mockDark = false;
const mockDims = { width: 393, height: 852, scale: 3, fontScale: 1 };
jest.mock("react-native/Libraries/Utilities/useWindowDimensions", () => ({ __esModule: true, default: () => mockDims }));
jest.mock("../../src/assets", () => ({ Images: { homeExploreMapDark: 2 } }));
jest.mock("@/components/AppImage", () => ({ AppImage: "AppImage" }));
jest.mock("react-native-vector-icons/MaterialIcons", () => "MaterialIcons");
jest.mock("react-native-svg", () => ({
  __esModule: true,
  default: "MapSvg",
  Polyline: "MapOutline",
}));
jest.mock("../../src/components/shared", () => ({ AppText: "AppText" }));
jest.mock("../../src/features/explore/assets", () => ({
  HomeExploreHotspotIcon: () => null,
  HomeExplorePinIcon: () => null,
  exploreImages: { homeMap: 1 },
}));
jest.mock("../../src/hooks/useTheme", () => ({
  useIsDark: () => mockDark,
  useTheme: () => ({
    colors: {
      surfacePrimary: "#fff",
      surfaceSecondary: "#111",
      textPrimary: mockDark ? "#fff" : "#000",
      border0: "#ccc",
    },
  }),
}));
import { HomeExploreNearYouSection } from "../../src/features/explore/components/HomeExploreNearYouSection";

let tree: TestRenderer.ReactTestRenderer;
const handlers = () => ({
  onExploreMap: jest.fn(),
  onGrowingNow: jest.fn(),
  onYearRound: jest.fn(),
});
const render = async (
  props: Partial<React.ComponentProps<typeof HomeExploreNearYouSection>> = {}
) => {
  const h = handlers();
  await act(async () => {
    tree = TestRenderer.create(
      <HomeExploreNearYouSection {...h} {...props} />
    );
  });
  return h;
};
const labelled = (label: string) =>
  tree.root.findAll(
    (node) =>
      node.type === TouchableOpacity && node.props.accessibilityLabel === label
  );
afterEach(async () => {
  if (tree) await act(async () => tree.unmount());
  mockDark = false; mockDims.width = 393; mockDims.fontScale = 1;
});

test("the whole banner is tappable and shows Explore Map when location is on", async () => {
  const h = await render({ locationGranted: true });
  expect(labelled("Explore Map")).toHaveLength(1);
  await act(async () => {
    labelled("Explore Map")[0].props.onPress();
  });
  expect(h.onExploreMap).toHaveBeenCalled();
});

test("shows the Explore Near You description under the heading", async () => {
  await render({ locationGranted: true });
  const labels = tree.root
    .findAllByType("AppText" as never)
    .map((node) => String(node.props.children));
  expect(labels).toContain("Explore Near You");
  expect(labels).toContain(
    "Discover bird sightings, hotspots, and species around your area."
  );
});

test("shows Enable Location when location access is off", async () => {
  await render({ locationGranted: false });
  expect(labelled("Enable Location")).toHaveLength(1);
  expect(labelled("Explore Map")).toHaveLength(0);
});

test("hides Spotted Now and Year-round rows in catalogue standalone mode", async () => {
  await render({ showRows: false });
  const labels = tree.root
    .findAllByType("AppText" as never)
    .map((node) => String(node.props.children));
  expect(labels).not.toContain("Spotted Now");
  expect(labels).not.toContain("Year-round");
});

const layoutCases = [320, 393, 768].flatMap(width => [false, true].flatMap(dark => [1, 2].map(fontScale => ({ width, dark, fontScale }))));
test.each(layoutCases)("Explore banner keeps its theme and content layout at width=$width dark=$dark text=$fontScale", async ({ width, dark, fontScale }) => {
  mockDims.width = width; mockDims.fontScale = fontScale; mockDark = dark;
  await render();
  const banner = labelled("Explore Map")[0];
  const measuredWidth = width - 58;
  await act(async () => banner.props.onLayout({ nativeEvent: { layout: { width: measuredWidth } } }));
  const style = StyleSheet.flatten(banner.props.style);
  expect(style.height).toBeUndefined();
  expect(style.minHeight).toBeGreaterThan(0);
  const description = tree.root.findAllByType("AppText" as never).find(node => node.props.children === "Discover bird sightings, hotspots, and species around your area.")!;
  expect(description.props.allowFontScaling).not.toBe(false);
  const art = tree.root.findAllByType("AppImage" as never);
  if (fontScale === 1) {
    expect(art).toHaveLength(1);
    expect(art[0].props.source).toBe(dark ? 2 : 1);
    expect(StyleSheet.flatten(art[0].props.style).opacity).toBeUndefined();
    expect(tree.root.findAllByType("MapOutline" as never)).toHaveLength(dark ? 0 : 1);
  } else {
    // Large text gets full-width copy, with no extra map row underneath the CTA.
    expect(art).toHaveLength(0);
    expect(tree.root.findAllByType(View).some(node => StyleSheet.flatten(node.props.style)?.width === measuredWidth - 32)).toBe(true);
  }
});
