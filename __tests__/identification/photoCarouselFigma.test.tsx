import React from "react";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { Image, ScrollView, Text, View, StyleSheet } from "react-native";
import { CatalogueDetailCarousel } from "../../src/features/collection/components/CatalogueDetailCarousel";
jest.mock("../../src/hooks/useTheme", () => ({
  useTheme: () => require("../../src/design-system/themes").lightTheme,
}));
jest.mock("../../src/components/AppImage", () => ({
  AppImage: "AppImage",
  CachedRemoteImage: "CachedRemoteImage",
}));
jest.mock("../../src/assets", () => ({
  Images: { card_image_placeholder: 1 },
}));
jest.mock("react-native-vector-icons/MaterialIcons", () => "MaterialIcons");
let tree: ReactTestRenderer;
const images = [
  { id: "capture", uri: "file:///bird.jpg", isReference: false },
  { id: "reference", uri: "https://example.com/bird.jpg", isReference: true },
];
const hasReference = () =>
  tree.root
    .findAllByType(Text)
    .some((node) => node.props.children === "Reference");
const layout = async (width: number) =>
  act(async () =>
    tree.root
      .findAllByType(View)
      .find((node) => node.props.onLayout)!
      .props.onLayout({ nativeEvent: { layout: { width } } })
  );
async function mount(dark = false) {
  await act(async () => {
    tree = create(
      <CatalogueDetailCarousel images={images} figmaDesign isDark={dark} />
    );
  });
  await layout(393);
}
afterEach(async () => {
  await act(async () => tree?.unmount());
});
it("shows only the reference badge, keeps captured photos unbadged and uses 180px inset photos", async () => {
  await mount();
  expect(hasReference()).toBe(false);
  expect(
    StyleSheet.flatten(tree.root.findByType(ScrollView).props.style)
  ).toMatchObject({ width: 353, height: 180 });
  await act(async () =>
    tree.root.findByProps({ accessibilityLabel: "Next image" }).props.onPress()
  );
  expect(hasReference()).toBe(true);
  await act(async () =>
    tree.root
      .findByProps({ accessibilityLabel: "Previous image" })
      .props.onPress()
  );
  expect(hasReference()).toBe(false);
});
it("preserves selection on resize, rejects old momentum and resets when images are replaced", async () => {
  await mount();
  await act(async () =>
    tree.root.findByProps({ accessibilityLabel: "Next image" }).props.onPress()
  );
  await layout(430);
  expect(hasReference()).toBe(true);
  await act(async () =>
    tree.root
      .findByType(ScrollView)
      .props.onMomentumScrollEnd({
        nativeEvent: {
          contentOffset: { x: 0 },
          layoutMeasurement: { width: 353 },
        },
      })
  );
  expect(hasReference()).toBe(true);
  await act(async () =>
    tree.update(
      <CatalogueDetailCarousel
        images={[{ ...images[0], uri: "file:///new.jpg" }, images[1]]}
        figmaDesign
      />
    )
  );
  expect(hasReference()).toBe(false);
});
it("uses the dark reference colour and displays a neutral failed-image state", async () => {
  await mount(true);
  await act(async () =>
    tree.root.findByProps({ accessibilityLabel: "Next image" }).props.onPress()
  );
  const label = tree.root
    .findAllByType(Text)
    .find((node) => node.props.children === "Reference")!;
  expect(
    StyleSheet.flatten(label.parent!.parent!.props.style).backgroundColor
  ).toBe("#16B6B4");
  const photo = tree.root
    .findAllByType("CachedRemoteImage" as never)
    .find((node) => node.props.uri === images[1].uri)!;
  await act(async () => photo.props.onError());
  expect(
    tree.root
      .findAllByType(Text)
      .some((node) => node.props.children === "No image")
  ).toBe(true);
});

it("keeps a local capture sharp over a solid backdrop without a second full-res blur decode", async () => {
  await mount();
  const user = tree.root
    .findAllByType(Image)
    .filter((node) => node.props.source?.uri === images[0].uri);
  // Local file:// captures use one contain decode; blur backdrop is solid fill.
  expect(user.map((node) => [node.props.resizeMode, node.props.blurRadius])).toEqual([
    ["contain", undefined],
  ]);
  const references = tree.root.findAllByType("CachedRemoteImage" as never);
  expect(references).toHaveLength(1);
  expect(references[0].props.resizeMode).toBe("cover");
});

it("keeps a remote capture sharp over a blurred backdrop without changing reference photos", async () => {
  await act(async () => {
    tree = create(
      <CatalogueDetailCarousel
        images={[
          { ...images[0], uri: "https://cdn.example/capture.jpg" },
          images[1],
        ]}
        figmaDesign
      />
    );
  });
  await layout(393);
  const user = tree.root
    .findAllByType(Image)
    .filter(
      (node) => node.props.source?.uri === "https://cdn.example/capture.jpg"
    );
  expect(
    user.map((node) => [node.props.resizeMode, node.props.blurRadius])
  ).toEqual([
    ["cover", expect.any(Number)],
    ["contain", undefined],
  ]);
  expect(tree.root.findAllByType("CachedRemoteImage" as never)).toHaveLength(1);
});

it("stops detail autoplay after touching the hero without resuming", async () => {
  jest.useFakeTimers();
  try {
    await act(async () => { tree = create(<CatalogueDetailCarousel images={images} figmaDesign autoScrollInterval={4000} />); });
    await layout(393);
    await act(async () => tree.root.findAllByType(Image).find(node => node.props.onLoadEnd)!.props.onLoadEnd());
    await act(async () => { jest.advanceTimersByTime(4000); });
    expect(hasReference()).toBe(true);
    await act(async () => tree.root.findAllByType(View).find(node => node.props.onTouchStart)!.props.onTouchStart());
    expect(typeof tree.root.findByType(ScrollView).props.onScrollBeginDrag).toBe("function");
    await act(async () => { jest.advanceTimersByTime(60000); });
    expect(hasReference()).toBe(true);
  } finally { jest.useRealTimers(); }
});
