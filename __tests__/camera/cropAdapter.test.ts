jest.mock("react-native-image-crop-picker", () => ({ openPicker: jest.fn() }));
jest.mock("../../src/features/camera/cropEditor/cropEditor.store", () => ({
  requestCropEditor: jest.fn(),
}));
jest.mock("../../src/features/camera/cropImageAndReturnObject", () => ({
  getMimeType: () => "image/jpeg",
  isImageCropPickerCancelError: (error: any) =>
    error?.code === "E_PICKER_CANCELLED",
  resolvePathsForOpenCropper: async (uri: string) => ({
    primary: uri,
    secondary: uri,
  }),
}));
jest.mock("../../src/features/camera/camera.utils", () => ({
  deferAfterNativeDismiss: jest.fn(async () => {}),
  releaseVisionCameraForNativeUi: jest.fn(async () => {}),
  settleBeforeNativeCropper: jest.fn(async () => {}),
  waitForAppActive: jest.fn(async () => {}),
}));
jest.mock("../../src/features/camera/identifyFlowLog", () => ({
  identifyFlowLog: jest.fn(),
  identifyFlowError: jest.fn(),
}));
import { openInteractiveCropper } from "../../src/features/camera/interactiveCrop";
import { requestCropEditor } from "../../src/features/camera/cropEditor/cropEditor.store";
import {
  releaseVisionCameraForNativeUi,
  settleBeforeNativeCropper,
} from "../../src/features/camera/camera.utils";
beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
});
afterEach(() => jest.useRealTimers());
it("keeps display quality and camera release/dismissal preparation", async () => {
  (requestCropEditor as jest.Mock).mockResolvedValue({
    path: "file:///edited.jpg",
    width: 1200,
    height: 1200,
    mime: "image/jpeg",
  });
  const task = openInteractiveCropper("file:///source.jpg", {
    fromCropHost: true,
  });
  await jest.runAllTimersAsync();
  await expect(task).resolves.toMatchObject({
    uri: "file:///edited.jpg",
    width: 1200,
    height: 1200,
  });
  expect(requestCropEditor).toHaveBeenCalledWith("file:///source.jpg", {
    maxSide: 1920,
    quality: 0.92,
  });
  expect(releaseVisionCameraForNativeUi).toHaveBeenCalledTimes(1);
  expect(settleBeforeNativeCropper).toHaveBeenCalledWith({
    afterCameraRelease: false,
  });
});
it("returns null on Retake/back even when fallbackToOriginal is enabled", async () => {
  (requestCropEditor as jest.Mock).mockResolvedValue(null);
  const task = openInteractiveCropper("file:///source.jpg", {
    fallbackToOriginal: true,
  });
  await jest.runAllTimersAsync();
  await expect(task).resolves.toBeNull();
});
it("keeps explicit feed output caps and quality", async () => {
  (requestCropEditor as jest.Mock).mockResolvedValue({
    path: "file:///edited.jpg",
  });
  const task = openInteractiveCropper("file:///source.jpg", {
    width: 1080,
    height: 1080,
    cropperOverrides: { compressImageQuality: 0.85 },
  });
  await jest.runAllTimersAsync();
  await task;
  expect(requestCropEditor).toHaveBeenCalledWith("file:///source.jpg", {
    maxSide: 1080,
    quality: 0.85,
  });
});
