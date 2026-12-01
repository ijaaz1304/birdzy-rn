import React from "react";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { useCarouselAutoplay } from "../src/hooks/useCarouselAutoplay";

let controls: ReturnType<typeof useCarouselAutoplay>;
let tree: ReactTestRenderer;
const advance = jest.fn();
function Harness({ enabled = true, identity = "first", intervalMs = 4000 }) {
  controls = useCarouselAutoplay({
    enabled,
    resetKey: identity,
    intervalMs,
    onAdvance: advance,
  });
  return null;
}
async function mount(props = {}) {
  await act(async () => {
    tree = create(<Harness {...props} />);
  });
}
const tick = (ms: number) =>
  act(() => {
    jest.advanceTimersByTime(ms);
  });
beforeEach(() => {
  jest.useFakeTimers();
  advance.mockClear();
});
afterEach(async () => {
  await act(async () => tree?.unmount());
  jest.useRealTimers();
});
it("autoplays at the configured interval before interaction", async () => {
  await mount();
  tick(3999);
  expect(advance).not.toHaveBeenCalled();
  tick(1);
  expect(advance).toHaveBeenCalledTimes(1);
  tick(4000);
  expect(advance).toHaveBeenCalledTimes(2);
});
it.each(["touch", "drag", "arrow"])(
  "stops after %s and never resumes after two seconds or later",
  async (kind) => {
    await mount();
    tick(3500);
    act(() => {
      if (kind === "touch") controls.touchHandlers.onTouchStart();
      if (kind === "drag") controls.scrollHandlers.onScrollBeginDrag();
      if (kind === "arrow") controls.onManualNavigation();
    });
    tick(2000);
    expect(advance).not.toHaveBeenCalled();
    tick(60000);
    expect(advance).not.toHaveBeenCalled();
    expect(jest.getTimerCount()).toBe(0);
  }
);
it("does not restart when images, interval or loading/enable state change after interaction", async () => {
  await mount();
  act(() => controls.touchHandlers.onTouchStart());
  await act(async () =>
    tree.update(<Harness enabled={false} identity="second" />)
  );
  await act(async () =>
    tree.update(<Harness enabled identity="third" intervalMs={2600} />)
  );
  tick(60000);
  expect(advance).not.toHaveBeenCalled();
});
it("starts when enabled, and cleans up the timer when unmounted", async () => {
  await mount({ enabled: false });
  tick(8000);
  expect(advance).not.toHaveBeenCalled();
  await act(async () => tree.update(<Harness enabled />));
  tick(4000);
  expect(advance).toHaveBeenCalledTimes(1);
  await act(async () => tree.unmount());
  tick(8000);
  expect(advance).toHaveBeenCalledTimes(1);
  expect(jest.getTimerCount()).toBe(0);
});
it("a newly mounted carousel can autoplay again", async () => {
  await mount();
  act(() => controls.onManualNavigation());
  await act(async () => tree.unmount());
  await mount();
  tick(4000);
  expect(advance).toHaveBeenCalledTimes(1);
});
