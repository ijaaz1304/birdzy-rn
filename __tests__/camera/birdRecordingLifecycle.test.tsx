import React from "react";
import { AppState } from "react-native";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { useBirdRecording } from "../../src/features/camera/hooks/useBirdRecording";
import { soundIdentifyRecordingService } from "../../src/services/audio/soundIdentifyRecording.service";
jest.mock("../../src/services/audio/soundIdentifyRecording.service", () => ({
  soundIdentifyRecordingService: {
    isSessionActive: jest.fn(() => false),
    isPaused: jest.fn(() => false),
    isFallbackRecorderActive: jest.fn(() => false),
    startRecording: jest.fn(),
    stopRecording: jest.fn(),
    elapsedRecordingSeconds: jest.fn(() => 60),
    getSpectrogramColumns: jest.fn(() => []),
    stopNativeCapture: jest.fn(),
    finalizeRecordingFile: jest.fn(() => Promise.resolve("file:///bird.wav")),
  },
}));
let api: ReturnType<typeof useBirdRecording>;
let tree: ReactTestRenderer;
let onAppState: (state: string) => void;
const completed = jest.fn();
function Probe() {
  api = useBirdRecording({ onRecordingComplete: completed });
  return null;
}
beforeEach(async () => {
  jest.clearAllMocks();
  jest.spyOn(AppState, "addEventListener").mockImplementation((_event, cb) => {
    onAppState = cb as (state: string) => void;
    return { remove: jest.fn() } as any;
  });
  await act(async () => {
    tree = create(<Probe />);
  });
});
afterEach(async () => {
  await act(async () => tree.unmount());
  jest.restoreAllMocks();
  jest.useRealTimers();
});
it("can stop a second recording on the same screen", async () => {
  await act(async () => {
    await api.beginRecording();
  });
  await act(async () => {
    await api.stopAndFinalize();
  });
  await act(async () => {
    await api.beginRecording();
  });
  await act(async () => {
    await api.stopAndFinalize();
  });
  expect(completed).toHaveBeenCalledTimes(2);
  expect(
    soundIdentifyRecordingService.finalizeRecordingFile
  ).toHaveBeenCalledTimes(2);
});
it("automatically finalizes at the 60 second limit", async () => {
  jest.useFakeTimers({ doNotFake: ["setImmediate"] });
  await act(async () => {
    await api.beginRecording();
  });
  await act(async () => {
    jest.advanceTimersByTime(1000);
    await new Promise<void>((resolve) => setImmediate(resolve));
  });
  expect(completed).toHaveBeenCalledWith("file:///bird.wav", 60, []);
});

it("cancels pending microphone startup when the app backgrounds", async () => {
  let finish!: () => void;
  jest
    .mocked(soundIdentifyRecordingService.startRecording)
    .mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        })
    );
  let starting!: Promise<void>;
  await act(async () => {
    starting = api.beginRecording();
  });
  expect(api.state).toBe("requesting_permission");
  await act(async () => {
    onAppState("background");
  });
  await act(async () => {
    finish();
    await starting;
  });
  expect(api.state).toBe("idle");
  expect(completed).not.toHaveBeenCalled();
  expect(soundIdentifyRecordingService.stopRecording).toHaveBeenCalled();
});

it("releases a recording that starts after Back was pressed during permission/startup", async () => {
  let finish!: () => void;
  jest
    .mocked(soundIdentifyRecordingService.startRecording)
    .mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        })
    );
  let starting!: Promise<void>;
  await act(async () => {
    starting = api.beginRecording();
  });
  await act(async () => {
    await api.cancelRecording();
  });
  await act(async () => {
    finish();
    await starting;
  });
  expect(soundIdentifyRecordingService.stopRecording).toHaveBeenCalled();
  expect(api.state).toBe("idle");
  expect(completed).not.toHaveBeenCalled();
});
it("does not reopen crop when a canceled finalization finishes late", async () => {
  let finish!: (uri: string) => void;
  jest
    .mocked(soundIdentifyRecordingService.finalizeRecordingFile)
    .mockImplementationOnce(
      () =>
        new Promise<string>((resolve) => {
          finish = resolve;
        })
    );
  await act(async () => {
    await api.beginRecording();
  });
  let stopping!: Promise<void>;
  await act(async () => {
    stopping = api.stopAndFinalize();
  });
  await act(async () => {
    await api.cancelRecording();
  });
  await act(async () => {
    finish("file:///late.wav");
    await stopping;
  });
  expect(completed).not.toHaveBeenCalled();
  expect(api.state).toBe("idle");
});
