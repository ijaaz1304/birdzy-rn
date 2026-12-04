import React from "react";
import TestRenderer, { act } from "react-test-renderer";
import { BackHandler } from "react-native";
let mockFocused = true;
jest.mock("@react-navigation/native", () => ({
  useIsFocused: () => mockFocused,
}));
import { useExploreBack } from "../../src/features/explore/useExploreBack";
import { useBackHandler } from "../../src/utils/backHandler";
const goBack = jest.fn();
const close = jest.fn();
const catalogue = jest.fn(() => true);
let tree: TestRenderer.ReactTestRenderer;
const listeners = new Set<() => boolean | null | undefined>();
function Probe({ sheet = false }: { sheet?: boolean }) {
  useBackHandler({ onBackPress: catalogue, priority: 5 });
  useExploreBack(goBack, close, sheet);
  return null;
}
const phoneBack = () =>
  [...listeners].reverse().some((handler) => handler() === true);
beforeEach(async () => {
  jest.clearAllMocks();
  mockFocused = true;
  jest
    .spyOn(BackHandler, "addEventListener")
    .mockImplementation((_event, callback) => {
      listeners.add(callback);
      return {
        remove: () => {
          listeners.delete(callback);
        },
      };
    });
  await act(async () => {
    tree = TestRenderer.create(<Probe />);
  });
});
afterEach(async () => {
  await act(async () => tree.unmount());
  listeners.clear();
  jest.restoreAllMocks();
});
test("one hardware press goes back once without Catalogue stealing it", () => {
  expect(phoneBack()).toBe(true);
  expect(goBack).toHaveBeenCalledTimes(1);
  expect(catalogue).not.toHaveBeenCalled();
});
test("hardware back first closes a sheet and only a later press leaves View all", async () => {
  await act(async () => tree.update(<Probe sheet />));
  phoneBack();
  expect(close).toHaveBeenCalledTimes(1);
  expect(goBack).not.toHaveBeenCalled();
  await act(async () => tree.update(<Probe />));
  phoneBack();
  expect(goBack).toHaveBeenCalledTimes(1);
});
test("a blurred Explore screen releases its handler", async () => {
  mockFocused = false;
  await act(async () => tree.update(<Probe />));
  expect(phoneBack()).toBe(false);
  expect(goBack).not.toHaveBeenCalled();
  expect(catalogue).not.toHaveBeenCalled();
});
