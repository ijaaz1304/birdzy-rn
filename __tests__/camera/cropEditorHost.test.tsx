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
it("hides Rotate, exports the unrotated crop and resolves after native modal dismissal", async () => {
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
  expect(
    tree.root.findAllByProps({ accessibilityLabel: "Rotate photo clockwise" })
  ).toHaveLength(0);
  await act(async () =>
    tree.root
      .findByProps({ accessibilityLabel: "Confirm crop" })
      .props.onPress()
  );
  expect(NativeModules.BirdCrop.exportEditedCrop).toHaveBeenCalledWith(
    "file:///source.jpg",
    expect.objectContaining({ turns: 0, maxSide: 1920, quality: 0.92 })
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

// Regression: iOS must use the measured full-width stage, not the inset frame.
import * as RN from "react-native";
it("fills the measured iOS stage and exports a valid crop after layout changes", async () => {
  const originalOS = Object.getOwnPropertyDescriptor(RN.Platform, "OS")!;
  Object.defineProperty(RN.Platform, "OS", {
    configurable: true,
    value: "ios",
  });
  jest.spyOn(require('react-native'), 'useWindowDimensions').mockReturnValue({
    width: 390,
    height: 844,
    scale: 3,
    fontScale: 1,
  });
  try {
    await act(async () => {
      tree = create(<CropEditorHost />);
    });
    await act(async () => {
      void requestCropEditor("file:///source.jpg");
    });
    const stage = tree.root.findAll(
      (node) => typeof node.props.onLayout === "function"
    )[0];
    await act(async () =>
      stage.props.onLayout({
        nativeEvent: { layout: { width: 390, height: 552 } },
      })
    );
    expect(
      tree.root.findAll((node) => {
        const style = RN.StyleSheet.flatten(node.props.style);
        return style?.width === 390 && style?.height === 552;
      }).length
    ).toBeGreaterThan(0);
    await act(async () =>
      tree.root
        .findByProps({ accessibilityLabel: "Confirm crop" })
        .props.onPress()
    );
    const rect = RN.NativeModules.BirdCrop.exportEditedCrop.mock.calls[0][1];
    expect(rect.width).toBeGreaterThan(0);
    expect(rect.height).toBeGreaterThan(0);
    expect(rect.x).toBeGreaterThanOrEqual(0);
    expect(rect.y).toBeGreaterThanOrEqual(0);
    expect(rect.x + rect.width).toBeLessThanOrEqual(1200);
    expect(rect.y + rect.height).toBeLessThanOrEqual(4096);
    await act(async () => tree.root.findByType(Modal).props.onDismiss());
  } finally {
    Object.defineProperty(RN.Platform, "OS", originalOS);
  }
});
