import React from "react";
import TestRenderer, { act } from "react-test-renderer";
import { Alert } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useCatalogueCardSound } from "../../src/features/catalogue/hooks/useCatalogueCardSound";
import { soundRecordingService } from "../../src/services/audio/soundRecording.service";

jest.mock("../../src/services/audio/soundRecording.service", () => ({
  soundRecordingService: { play: jest.fn(), stopPlayback: jest.fn().mockResolvedValue(undefined) },
}));
jest.mock("../../src/features/app-logs/app-logs.store", () => ({
  useAppLogsStore: { getState: () => ({ warn: jest.fn() }) },
}));
const play = jest.mocked(soundRecordingService.play);
let state: ReturnType<typeof useCatalogueCardSound>;
let tree: TestRenderer.ReactTestRenderer;
function Probe() { state = useCatalogueCardSound(); return null; }
function deferred() {
  let resolve!: () => void;
  let reject!: (e: Error) => void;
  const promise = new Promise<void>((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
beforeEach(async () => {
  jest.clearAllMocks();
  play.mockResolvedValue(undefined);
  jest.spyOn(Alert, "alert").mockImplementation(() => {});
  await act(async () => { tree = TestRenderer.create(<Probe />); });
});
afterEach(async () => { await act(async () => tree.unmount()); jest.restoreAllMocks(); });

test("tries the next distinct URL if the first sound fails", async () => {
  play.mockRejectedValueOnce(new Error("unavailable"));
  await act(async () => { await state.toggleSound("bird", [" first ", "first", "second"]); });
  expect(play.mock.calls.map(c => c[0])).toEqual(["first", "second"]);
  expect(state.playingId).toBe("bird");
  expect(Alert.alert).not.toHaveBeenCalled();
});
test("clears the icon and reports an error if every URL fails", async () => {
  play.mockRejectedValue(new Error("native player unavailable"));
  await act(async () => { await state.toggleSound("bird", ["first"]); });
  expect(state.playingId).toBeNull();
  expect(Alert.alert).toHaveBeenCalledTimes(1);
});
test("rapid second tap cancels pending playback without a stale alert or retry", async () => {
  const pending = deferred(); play.mockReturnValueOnce(pending.promise);
  let first!: Promise<void>;
  await act(async () => {
    first = state.toggleSound("bird", ["first", "second"]);
    await state.toggleSound("bird", ["first", "second"]);
  });
  await act(async () => { pending.reject(new Error("late failure")); await first; });
  expect(state.playingId).toBeNull();
  expect(play).toHaveBeenCalledTimes(1);
  expect(soundRecordingService.stopPlayback).toHaveBeenCalled();
  expect(Alert.alert).not.toHaveBeenCalled();
});
test("an old completion cannot mute a newer play of the same card", async () => {
  await act(async () => { await state.toggleSound("bird", ["first"]); });
  const oldEnd = play.mock.calls[0][1]!.onEnd!;
  await act(async () => { await state.toggleSound("bird", ["first"]); });
  await act(async () => { await state.toggleSound("bird", ["first"]); });
  await act(async () => { oldEnd(); });
  expect(state.playingId).toBe("bird");
});
test("blur cancels a pending request and suppresses late failures", async () => {
  const cleanup = jest.mocked(useFocusEffect).mock.calls.at(-1)![0]()!;
  const pending = deferred(); play.mockReturnValueOnce(pending.promise);
  let task!: Promise<void>;
  await act(async () => { task = state.toggleSound("bird", ["first", "second"]); });
  await act(async () => { cleanup(); pending.reject(new Error("late failure")); await task; });
  expect(state.playingId).toBeNull();
  expect(play).toHaveBeenCalledTimes(1);
  expect(Alert.alert).not.toHaveBeenCalled();
});
test("does not start a player for empty URLs", async () => {
  await act(async () => { await state.toggleSound("bird", [" "]); });
  expect(play).not.toHaveBeenCalled();
  expect(state.playingId).toBeNull();
});
