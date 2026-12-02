import React from "react";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { BackHandler } from "react-native";
import { useBackHandler } from "../src/utils/backHandler";
let mockFocused = true;
jest.mock("@react-navigation/native", () => ({
  useIsFocused: () => mockFocused,
}));
it("unsubscribes a mounted screen on blur and reattaches its latest handler on focus", async () => {
  const remove = jest.fn();
  const listener = jest
    .spyOn(BackHandler, "addEventListener")
    .mockReturnValue({ remove });
  const first = jest.fn(() => true);
  const second = jest.fn(() => true);
  function Probe({ handler }: { handler: () => boolean }) {
    useBackHandler({ onBackPress: handler });
    return null;
  }
  let tree: ReactTestRenderer;
  await act(async () => {
    tree = create(<Probe handler={first} />);
  });
  expect(listener).toHaveBeenCalledTimes(1);
  expect(listener.mock.calls[0][1]()).toBe(true);
  expect(first).toHaveBeenCalledTimes(1);
  mockFocused = false;
  await act(async () => tree!.update(<Probe handler={second} />));
  expect(remove).toHaveBeenCalledTimes(1);
  expect(listener).toHaveBeenCalledTimes(1);
  mockFocused = true;
  await act(async () => tree!.update(<Probe handler={second} />));
  expect(listener.mock.calls.at(-1)![1]()).toBe(true);
  expect(second).toHaveBeenCalledTimes(1);
  await act(async () => tree!.unmount());
  listener.mockRestore();
});
