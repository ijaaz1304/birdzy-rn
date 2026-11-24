import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCloserPhotoPrompt } from "../../src/features/camera/useCloserPhotoPrompt";
import { SCREEN_STORAGE_KEYS } from "../../src/constants/storageConstants";
const stored: Record<string, string> = {};
let result: ReturnType<typeof useCloserPhotoPrompt>;
let tree: ReactTestRenderer;
function Harness({ active = true, freeScanVisible = false }) {
  result = useCloserPhotoPrompt(active, freeScanVisible);
  return null;
}
async function render(props = {}) {
  await act(async () => {
    tree = create(<Harness {...props} />);
  });
  await tick();
}
async function tick() {
  await act(async () => {
    jest.advanceTimersByTime(350);
  });
}
async function addAnother() {
  await act(async () => {
    result.request();
  });
  await tick();
}
beforeEach(() => {
  jest.useFakeTimers();
  Object.keys(stored).forEach((key) => delete stored[key]);
  (AsyncStorage.getItem as jest.Mock).mockImplementation(
    async (key) => stored[key] ?? null
  );
  (AsyncStorage.setItem as jest.Mock).mockImplementation(async (key, value) => {
    stored[key] = value;
  });
});
afterEach(async () => {
  await act(async () => tree?.unmount());
  jest.useRealTimers();
});
it("never opens automatically on entry or after free-scan information closes", async () => {
  await render({ freeScanVisible: true });
  await act(async () => {
    tree.update(<Harness freeScanVisible={false} />);
  });
  await tick();
  expect(result.visible).toBe(false);
});
it("opens after Add Another Photo without depending on free-scan introduction history", async () => {
  await render();
  expect(result.visible).toBe(false);
  await addAnother();
  expect(result.visible).toBe(true);
});
it("waits for a blocking free-scan popup only when Add Another Photo requested the tip", async () => {
  await render({ freeScanVisible: true });
  await addAnother();
  expect(result.visible).toBe(false);
  await act(async () => {
    tree.update(<Harness freeScanVisible={false} />);
  });
  await tick();
  expect(result.visible).toBe(true);
});
it("persists on presentation and never reopens on later Add Another Photo taps or remounts", async () => {
  await render();
  await addAnother();
  expect(stored[SCREEN_STORAGE_KEYS.HAS_SEEN_CLOSER_PHOTO]).toBeUndefined();
  await act(async () => {
    result.onShow();
    result.onClose();
  });
  expect(stored[SCREEN_STORAGE_KEYS.HAS_SEEN_CLOSER_PHOTO]).toBe("true");
  await addAnother();
  expect(result.visible).toBe(false);
  await act(async () => tree.unmount());
  await render();
  await addAnother();
  expect(result.visible).toBe(false);
});
it("cancels a pending request on leaving and requires a fresh Add Another Photo tap", async () => {
  await render();
  await act(async () => {
    result.request();
  });
  await act(async () => {
    tree.update(<Harness active={false} />);
  });
  await tick();
  expect(result.visible).toBe(false);
  expect(stored[SCREEN_STORAGE_KEYS.HAS_SEEN_CLOSER_PHOTO]).toBeUndefined();
  await act(async () => {
    tree.update(<Harness />);
  });
  await tick();
  expect(result.visible).toBe(false);
  await addAnother();
  expect(result.visible).toBe(true);
});
