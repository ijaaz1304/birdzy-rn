import React from "react";
import { act, create } from "react-test-renderer";
import { TopMatchImageCarousel } from "../src/components/TopMatchImageCarousel";
import { topMatchImageUrls } from "../src/utils/topMatchImageUrls";

const mockScrollTo = jest.fn();
let mockFocused = true;
let mockReduceMotion = false;
const mockListeners: Record<string, (value: any) => void> = {};
jest.mock("@react-navigation/native", () => ({
  useIsFocused: () => mockFocused,
}));
jest.mock("react-native", () => {
  const React = require("react");
  return {
    AccessibilityInfo: {
      isReduceMotionEnabled: () => Promise.resolve(mockReduceMotion),
      addEventListener: (event: string, cb: (value: any) => void) => {
        mockListeners[event] = cb;
        return { remove: jest.fn() };
      },
    },
    AppState: {
      currentState: "active",
      addEventListener: (event: string, cb: (value: any) => void) => {
        mockListeners[event] = cb;
        return { remove: jest.fn() };
      },
    },
    ScrollView: React.forwardRef((props: any, ref: any) => {
      React.useImperativeHandle(ref, () => ({ scrollTo: mockScrollTo }));
      return React.createElement("ScrollView", props, props.children);
    }),
    View: "View",
    Image: "Image",
    Pressable: "Pressable",
    Text: "Text",
    StyleSheet: { create: (styles: any) => styles },
  };
});
const props = {
  imageUrls: ["https://db/a.jpg", "https://db/b.jpg"],
  name: "Match",
  onPress: jest.fn(),
};
let tree: ReturnType<typeof create>;
async function mount(extra = {}) {
  await act(async () => {
    tree = create(<TopMatchImageCarousel {...props} {...extra} />);
  });
  mockScrollTo.mockClear();
}
beforeEach(() => {
  jest.useFakeTimers();
  mockFocused = true;
  mockReduceMotion = false;
  mockScrollTo.mockClear();
});
afterEach(() => {
  act(() => tree?.unmount());
  jest.useRealTimers();
});
it("cycles database photos every four seconds and wraps", async () => {
  await mount();
  act(() => jest.advanceTimersByTime(4000));
  expect(mockScrollTo).toHaveBeenLastCalledWith({ x: 100, animated: true });
  act(() => jest.advanceTimersByTime(4000));
  expect(mockScrollTo).toHaveBeenLastCalledWith({ x: 0, animated: false });
});
it("stops permanently after touch, while details remain usable", async () => {
  await mount();
  act(() => tree.root.findAllByType("View" as any)[0].props.onTouchStart());
  act(() => jest.advanceTimersByTime(12000));
  expect(mockScrollTo).not.toHaveBeenCalled();
  act(() => tree.root.findAllByType("Pressable" as any)[0].props.onPress());
  expect(props.onPress).toHaveBeenCalled();
});
it("pauses in background and on navigation blur", async () => {
  await mount();
  act(() => mockListeners.change("background"));
  act(() => jest.advanceTimersByTime(4000));
  expect(mockScrollTo).not.toHaveBeenCalled();
  act(() => mockListeners.change("active"));
  act(() => jest.advanceTimersByTime(4000));
  expect(mockScrollTo).toHaveBeenCalledWith({ x: 100, animated: true });
  mockScrollTo.mockClear();
  mockFocused = false;
  await act(async () => tree.update(<TopMatchImageCarousel {...props} />));
  act(() => jest.advanceTimersByTime(4000));
  expect(mockScrollTo).not.toHaveBeenCalled();
});
it("does not autoplay one photo or with reduced motion", async () => {
  mockReduceMotion = true;
  await mount();
  act(() => jest.advanceTimersByTime(8000));
  expect(mockScrollTo).not.toHaveBeenCalled();
  act(() => mockListeners.reduceMotionChanged(false));
  await act(async () =>
    tree.update(
      <TopMatchImageCarousel {...props} imageUrls={[props.imageUrls[0]]} />
    )
  );
  mockScrollTo.mockClear();
  act(() => jest.advanceTimersByTime(8000));
  expect(mockScrollTo).not.toHaveBeenCalled();
});
it("drops broken photos independently and shows a fallback when all fail", async () => {
  await mount();
  act(() => tree.root.findAllByType("Image" as any)[0].props.onError());
  expect(tree.root.findAllByType("Image" as any)).toHaveLength(1);
  act(() => tree.root.findAllByType("Image" as any)[0].props.onError());
  expect(tree.root.findAllByType("Image" as any)).toHaveLength(0);
  expect(tree.root.findByType("Text" as any).props.children).toBe("No image");
});
it("resolves all database images, deduplicates and excludes local upload paths", () => {
  expect(
    topMatchImageUrls(
      {
        match: { canonicalName: "rock", images: ["a.jpg", "https://db/b.jpg"] },
        imageUrls: ["https://db/b.jpg"],
        image: "file:///upload.jpg",
      },
      (name, file) => `https://db/${name}/${file}`
    )
  ).toEqual(["https://db/rock/a.jpg", "https://db/b.jpg"]);
});

it("bounds decoded photos for a large reference gallery while retaining all pages", async () => {
  await mount({
    imageUrls: Array.from({ length: 100 }, (_, i) => `https://db/${i}.jpg`),
  });
  expect(tree.root.findAllByType("Pressable" as any)).toHaveLength(100);
  expect(tree.root.findAllByType("Image" as any)).toHaveLength(2);
  act(() => jest.advanceTimersByTime(4000));
  expect(tree.root.findAllByType("Image" as any)).toHaveLength(3);
  const scroll = tree.root.findByType("ScrollView" as any);
  act(() =>
    scroll.props.onMomentumScrollEnd({
      nativeEvent: { contentOffset: { x: 5000 } },
    })
  );
  expect(
    tree.root
      .findAllByType("Image" as any)
      .map((image) => image.props.source.uri)
  ).toEqual(["https://db/49.jpg", "https://db/50.jpg", "https://db/51.jpg"]);
});
it("does not animate or rerender when the parent scrolling ref pauses autoplay", async () => {
  const autoplayPaused = { current: false };
  const commits = jest.fn();
  await act(async () => {
    tree = create(
      <React.Profiler id="carousel" onRender={commits}>
        <TopMatchImageCarousel {...props} autoplayPaused={autoplayPaused} />
      </React.Profiler>
    );
  });
  commits.mockClear();
  mockScrollTo.mockClear();
  autoplayPaused.current = true;
  act(() => jest.advanceTimersByTime(40000));
  expect(mockScrollTo).not.toHaveBeenCalled();
  expect(commits).not.toHaveBeenCalled();
  act(() => tree.root.findAllByType("Pressable" as any)[0].props.onPress());
  expect(props.onPress).toHaveBeenCalled();
});
