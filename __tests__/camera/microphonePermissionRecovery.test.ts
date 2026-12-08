import AsyncStorage from "@react-native-async-storage/async-storage";
import { check, request } from "react-native-permissions";
import {
  checkMicrophonePermission,
  requestMicrophonePermission,
} from "../../src/services/permissions/permission.service";

jest.mock("react-native-permissions", () => ({
  PERMISSIONS: { IOS: { MICROPHONE: "microphone" }, ANDROID: { RECORD_AUDIO: "microphone" } },
  RESULTS: { GRANTED: "granted", LIMITED: "limited", DENIED: "denied", BLOCKED: "blocked" },
  check: jest.fn(), request: jest.fn(),
}));

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.mocked(check).mockResolvedValue("denied" as never);
  jest.mocked(request).mockResolvedValue("denied" as never);
});

it("switches to Settings after two native denials and retains that recovery on re-entry", async () => {
  expect(await requestMicrophonePermission()).toMatchObject({ granted: false, blocked: false });
  expect(await requestMicrophonePermission()).toMatchObject({ granted: false, blocked: true, canRequestAgain: false });
  expect(await checkMicrophonePermission()).toMatchObject({ blocked: true, canRequestAgain: false });
});

it("clears denial history after granting microphone access in Settings", async () => {
  await requestMicrophonePermission();
  await requestMicrophonePermission();
  jest.mocked(check).mockResolvedValue("granted" as never);
  expect(await checkMicrophonePermission()).toMatchObject({ granted: true, blocked: false });
  jest.mocked(check).mockResolvedValue("denied" as never);
  expect(await checkMicrophonePermission()).toMatchObject({ granted: false, blocked: false });
});
