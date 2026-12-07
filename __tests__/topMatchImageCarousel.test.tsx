import React from "react";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { TopMatchImageCarousel } from "../src/components/TopMatchImageCarousel";
import { SynchronizedMatchAutoplay } from "../src/components/SynchronizedMatchAutoplay";
import { topMatchImageUrls } from "../src/utils/topMatchImageUrls";
let mockFocused = true;
let mockReduceMotion = false;
const mockListeners: Record<string, (value: any) => void> = {};
const mockControllers: { tag: string; scrollTo: jest.Mock }[] = [];
jest.mock("@react-navigation/native", () => ({
  useIsFocused: () => mockFocused,
}));
jest.mock("react-native", () => {
  const React = require("react");
  return {
    AccessibilityInfo: {
      isReduceMotionEnabled: () => Promise.resolve(mockReduceMotion),
      addEventListener: (name: string, listener: any) => {
        mockListeners[name] = listener;
        return { remove: jest.fn() };
      },
    },
    AppState: {
      currentState: "active",
      addEventListener: (name: string, listener: any) => {
        mockListeners[name] = listener;
        return { remove: jest.fn() };
      },
    },
    ScrollView: React.forwardRef((props: any, ref: any) => {
      const controller = React.useMemo(() => {
        const value = { tag: props.testID, scrollTo: jest.fn() };
        mockControllers.push(value);
        return value;
      }, []);
      React.useImperativeHandle(ref, () => controller);
      return React.createElement("ScrollView", props, props.children);
    }),
    View: "View",
    Image: "Image",
    Pressable: "Pressable",
    Text: "Text",
    StyleSheet: { create: (value: any) => value },
  };
});
const open = jest.fn();
let tree: ReactTestRenderer;
let intervalSpy: jest.SpyInstance;
const urls = (card: number, count = 3) =>
  Array.from(
    { length: count },
    (_, index) => `https://db/${card}-${index}.jpg`
  );
function Group({
  count = 5,
  expected = 5,
  paused = false,
  photoCount = 3,
}: {
  count?: number;
  expected?: number;
  paused?: boolean;
  photoCount?: number;
}) {
  return (
    <SynchronizedMatchAutoplay expectedCount={expected} paused={paused}>
      {Array.from({ length: count }, (_, index) => (
        <TopMatchImageCarousel
          key={index}
          name={`Match ${index}`}
          imageUrls={urls(index, photoCount)}
          onPress={open}
        />
      ))}
    </SynchronizedMatchAutoplay>
  );
}
async function mount(view = <Group />) {
  await act(async () => {
    tree = create(view);
  });
  await layout();
}
async function layout() {
  await act(async () =>
    tree.root
      .findAllByType("ScrollView" as never)
      .forEach((view) => view.props.onLayout())
  );
}
async function loadAll() {
  await act(async () =>
    tree.root
      .findAllByType("Image" as never)
      .forEach((photo) => photo.props.onLoad())
  );
}
function clearScrolls() {
  mockControllers.forEach((controller) => controller.scrollTo.mockClear());
}
async function tick() {
  await act(async () => jest.advanceTimersByTime(4000));
}
async function finishSlides() {
  await act(async () =>
    tree.root.findAllByType("ScrollView" as never).forEach((view, index) => {
      const last = mockControllers[index].scrollTo.mock.calls.at(-1)?.[0];
      if (last)
        view.props.onMomentumScrollEnd({
          nativeEvent: { contentOffset: { x: last.x } },
        });
    })
  );
}
beforeEach(() => {
  jest.useFakeTimers();
  intervalSpy = jest.spyOn(globalThis, "setInterval");
  mockFocused = true;
  mockReduceMotion = false;
  mockControllers.length = 0;
  open.mockClear();
});
afterEach(async () => {
  await act(async () => tree?.unmount());
  intervalSpy.mockRestore();
  jest.useRealTimers();
});
it("uses one clock and waits for the fifth next photo to decode before moving all five", async () => {
  await mount();
  const lists = tree.root.findAllByType("ScrollView" as never);
  await act(async () =>
    lists.forEach((list, index) =>
      list.findAllByType("Image" as never).forEach((photo, slot) => {
        if (index < 4 || slot < 2) photo.props.onLoad();
      })
    )
  );
  clearScrolls();
  expect(intervalSpy).toHaveBeenCalledTimes(1);
  await tick();
  mockControllers.forEach((controller) =>
    expect(controller.scrollTo).not.toHaveBeenCalled()
  );
  await loadAll();
  await tick();
  mockControllers.forEach((controller) =>
    expect(controller.scrollTo).toHaveBeenLastCalledWith({
      x: 200,
      animated: true,
    })
  );
});
it("joins a late fifth card to the current screen step instead of starting its own timer", async () => {
  await mount(<Group count={4} expected={4} />);
  await loadAll();
  await tick();
  await finishSlides();
  await act(async () => tree.update(<Group count={5} expected={5} />));
  await layout();
  expect(mockControllers[4].scrollTo).toHaveBeenLastCalledWith({
    x: 200,
    animated: false,
  });
  await loadAll();
  clearScrolls();
  await tick();
  mockControllers.forEach((controller) =>
    expect(controller.scrollTo).toHaveBeenLastCalledWith({
      x: 300,
      animated: true,
    })
  );
  expect(intervalSpy).toHaveBeenCalledTimes(1);
});
it("slides through the loop without replacing the current decoded image or jumping backwards", async () => {
  await mount(<Group count={1} expected={1} photoCount={2} />);
  await loadAll();
  const first = tree.root.findByProps({
    testID: "top-match-photo-1:https://db/0-0.jpg",
  });
  clearScrolls();
  await tick();
  expect(mockControllers[0].scrollTo).toHaveBeenLastCalledWith({
    x: 200,
    animated: true,
  });
  await finishSlides();
  await loadAll();
  await tick();
  expect(mockControllers[0].scrollTo).toHaveBeenLastCalledWith({
    x: 300,
    animated: true,
  });
  expect(
    tree.root.findByProps({ testID: "top-match-photo-1:https://db/0-0.jpg" })
  ).toBe(first);
  await finishSlides();
  expect(mockControllers[0].scrollTo).toHaveBeenLastCalledWith({
    x: 100,
    animated: false,
  });
  expect(
    tree.root.findByProps({ testID: "top-match-photo-1:https://db/0-0.jpg" })
  ).toBe(first);
});
it("does not permanently stop a card on a vertical touch and resumes the group after parent scrolling", async () => {
  await mount();
  await loadAll();
  clearScrolls();
  expect(
    tree.root
      .findAllByType("View" as never)
      .some((view) => view.props.onTouchStart)
  ).toBe(false);
  await act(async () => tree.update(<Group paused />));
  await tick();
  mockControllers.forEach((controller) =>
    expect(controller.scrollTo).not.toHaveBeenCalled()
  );
  await act(async () => tree.update(<Group paused={false} />));
  await tick();
  mockControllers.forEach((controller) =>
    expect(controller.scrollTo).toHaveBeenLastCalledWith({
      x: 200,
      animated: true,
    })
  );
});
it("only a manual horizontal drag stops that card, while the other cards retain the screen clock", async () => {
  await mount();
  await loadAll();
  clearScrolls();
  await act(async () =>
    tree.root.findAllByType("ScrollView" as never)[0].props.onScrollBeginDrag()
  );
  await tick();
  expect(mockControllers[0].scrollTo).not.toHaveBeenCalled();
  mockControllers.slice(1).forEach((controller) =>
    expect(controller.scrollTo).toHaveBeenLastCalledWith({
      x: 200,
      animated: true,
    })
  );
  await act(async () =>
    tree.root
      .findByProps({ accessibilityLabel: "View Match 0 photo 1 of 3" })
      .props.onPress()
  );
  expect(open).toHaveBeenCalledTimes(1);
});
it("honors background, reduced motion and navigation blur without a second clock", async () => {
  await mount();
  await loadAll();
  clearScrolls();
  await act(async () => mockListeners.change("background"));
  await tick();
  mockControllers.forEach((controller) =>
    expect(controller.scrollTo).not.toHaveBeenCalled()
  );
  await act(async () => mockListeners.change("active"));
  await act(async () => mockListeners.reduceMotionChanged(true));
  await tick();
  mockControllers.forEach((controller) =>
    expect(controller.scrollTo).not.toHaveBeenCalled()
  );
  await act(async () => mockListeners.reduceMotionChanged(false));
  mockFocused = false;
  await act(async () => tree.update(<Group />));
  await tick();
  mockControllers.forEach((controller) =>
    expect(controller.scrollTo).not.toHaveBeenCalled()
  );
});
it("keeps decoding bounded for a large gallery and recovers from failed photos", async () => {
  await mount(
    <TopMatchImageCarousel
      name="Large"
      imageUrls={urls(0, 100)}
      onPress={open}
    />
  );
  await loadAll();
  expect(tree.root.findAllByType("Image" as never).length).toBeLessThanOrEqual(
    4
  );
  await tick();
  await loadAll();
  expect(tree.root.findAllByType("Image" as never).length).toBeLessThanOrEqual(
    4
  );
  await act(async () =>
    tree.update(
      <TopMatchImageCarousel
        name="Large"
        imageUrls={["https://db/broken.jpg"]}
        onPress={open}
      />
    )
  );
  await act(async () =>
    tree.root.findAllByType("Image" as never)[0].props.onError()
  );
  expect(tree.root.findAllByType("Image" as never)).toHaveLength(0);
  expect(tree.root.findByType("Text" as never).props.children).toBe("No image");
});
it("does not animate a single photo and keeps details taps usable", async () => {
  await mount(<Group count={1} expected={1} photoCount={1} />);
  await loadAll();
  clearScrolls();
  await tick();
  expect(mockControllers[0].scrollTo).not.toHaveBeenCalled();
  await act(async () =>
    tree.root.findAllByType("Pressable" as never)[0].props.onPress()
  );
  expect(open).toHaveBeenCalledTimes(1);
});
it("resolves database photos while excluding the uploaded identification image", () => {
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
