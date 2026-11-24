jest.mock("../../src/assets/capture-figma/back.svg", () => "back");
jest.mock("../../src/assets/capture-figma/retake.svg", () => "retake");
jest.mock("../../src/assets/capture-figma/rotate.svg", () => "rotate");
jest.mock("../../src/assets/capture-figma/frame.svg", () => "frame");
jest.mock("../../src/assets/capture-figma/confirm.svg", () => "confirm");
jest.mock("../../src/assets/capture-figma/tick.svg", () => "tick");
jest.mock(
  "../../src/assets/capture-figma/confirm-dark.svg",
  () => "confirm-dark"
);
jest.mock("../../src/assets/capture-figma/tick-dark.svg", () => "tick-dark");
jest.mock("../../src/assets/capture-figma/close.svg", () => "close");
jest.mock("../../src/assets/capture-figma/close-dark.svg", () => "close-dark");
jest.mock("../../src/assets/capture-figma/remove.svg", () => "remove");
jest.mock(
  "../../src/assets/capture-figma/remove-dark.svg",
  () => "remove-dark"
);
import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { Alert, Image, Modal, NativeModules } from "react-native";
import { CropEditorHost } from "../../src/features/camera/cropEditor/CropEditorHost";
import {
  requestCropEditor,
  useCropEditorStore,
} from "../../src/features/camera/cropEditor/cropEditor.store";
jest.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 32 }),
}));
jest.mock("../../src/hooks/useTheme", () => ({ useIsDark: () => false }));
let tree: ReactTestRenderer;
beforeEach(() => {
  useCropEditorStore.setState({ request: null, closing: false });
  jest.spyOn(Image, "getSize").mockImplementation((_uri, success) => {
    success(1200, 4096);
  });
  NativeModules.BirdCrop = {
    exportEditedCrop: jest.fn(async () => ({
      path: "file:///edited.jpg",
      width: 1200,
      height: 1200,
      mime: "image/jpeg",
    })),
  };
});
afterEach(async () => {
  await act(async () => tree?.unmount());
  jest.restoreAllMocks();
});
it("exports the adjusted photo and resolves only after native modal dismissal", async () => {
  await act(async () => {
    tree = create(<CropEditorHost />);
  });
  let result: Promise<any>;
  await act(async () => {
    result = requestCropEditor("file:///source.jpg", {
      maxSide: 1920,
      quality: 0.92,
    });
  });
  await act(async () =>
    tree.root
      .findByProps({ accessibilityLabel: "Rotate photo clockwise" })
      .props.onPress()
  );
  await act(async () =>
    tree.root
      .findByProps({ accessibilityLabel: "Confirm crop" })
      .props.onPress()
  );
  expect(NativeModules.BirdCrop.exportEditedCrop).toHaveBeenCalledWith(
    "file:///source.jpg",
    expect.objectContaining({ turns: 1, maxSide: 1920, quality: 0.92 })
  );
  expect(useCropEditorStore.getState().closing).toBe(true);
  await act(async () => tree.root.findByType(Modal).props.onDismiss());
  await expect(result!).resolves.toEqual(
    expect.objectContaining({ path: "file:///edited.jpg" })
  );
});
it("retake cancels without exporting", async () => {
  await act(async () => {
    tree = create(<CropEditorHost />);
  });
  let result: Promise<any>;
  await act(async () => {
    result = requestCropEditor("file:///source.jpg");
  });
  await act(async () =>
    tree.root
      .findByProps({ accessibilityLabel: "Retake photo" })
      .props.onPress()
  );
  await act(async () => tree.root.findByType(Modal).props.onDismiss());
  await expect(result!).resolves.toBeNull();
  expect(NativeModules.BirdCrop.exportEditedCrop).not.toHaveBeenCalled();
});

it("keeps a failed export recoverable without completing the crop", async () => {
  jest.spyOn(Alert, "alert").mockImplementation(() => {});
  await act(async () => {
    tree = create(<CropEditorHost />);
  });
  let result: Promise<any>;
  await act(async () => {
    result = requestCropEditor("file:///source.jpg");
  });
  NativeModules.BirdCrop.exportEditedCrop.mockRejectedValueOnce(
    new Error("write failed")
  );
  await act(async () =>
    tree.root
      .findByProps({ accessibilityLabel: "Confirm crop" })
      .props.onPress()
  );
  expect(Alert.alert).toHaveBeenCalledWith(
    "Unable to crop photo",
    "Please try again or retake the photo."
  );
  expect(useCropEditorStore.getState().request).not.toBeNull();
  expect(
    tree.root.findByProps({ accessibilityLabel: "Confirm crop" }).props.disabled
  ).toBe(false);
  await act(async () =>
    tree.root
      .findByProps({ accessibilityLabel: "Retake photo" })
      .props.onPress()
  );
  await act(async () => tree.root.findByType(Modal).props.onDismiss());
  await expect(result!).resolves.toBeNull();
});
