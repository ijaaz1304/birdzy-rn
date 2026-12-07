import React from "react";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { View, Text, StyleSheet, Modal } from "react-native";
import { WishlistRemovalDialog } from "../src/components/WishlistRemovalDialog";
let tree: ReactTestRenderer;
let mockDark = false;
const confirm = jest.fn();
const close = jest.fn();
afterEach(async () => {
  await act(async () => tree?.unmount());
  jest.clearAllMocks();
  mockDark = false;
});
jest.mock("../src/hooks/useTheme", () => ({
  useIsDark: () => mockDark,
  useTheme: () =>
    mockDark
      ? require("../src/design-system/themes").darkTheme
      : require("../src/design-system/themes").lightTheme,
}));
jest.mock("../src/atoms", () => ({
  Text: require("react-native").Text,
  Button: "Button",
}));
jest.mock("../src/assets", () => ({ Images: { trashLight: 1, trashDark: 2 }, RemoveWishlistTrashDark: "RemoveWishlistTrashDark" }));
jest.mock("../src/components/AppImage", () => ({ AppImage: "AppImage" }));
jest.mock("../src/components/shared/CloseIcon", () => ({
  CloseIcon: "CloseIcon",
}));
jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: require("react-native").View,
}));
it.each([false, true])(
  "retains the earlier translucent backdrop and question-only copy, dark=%s",
  async (dark) => {
    mockDark = dark;
    await act(async () => {
      tree = create(
        <WishlistRemovalDialog
          visible
          mineralName="Rare species"
          onConfirm={confirm}
          onClose={close}
        />
      );
    });
    expect(tree.root.findByType(Modal).props.transparent).toBe(true);
    const texts = tree.root
      .findAllByType(Text)
      .map((node) => node.props.children);
    expect(texts).toContain("Do you want to remove from your wishlist?");
    expect(texts.filter((text) => typeof text === "string")).toEqual([
      "Do you want to remove from your wishlist?",
    ]);
    expect(
      tree.root
        .findAllByType(View)
        .some(
          (node) =>
            String(
              StyleSheet.flatten(node.props.style)?.backgroundColor
            ).replace(/\s/g, "") === "rgba(0,0,0,0.5)"
        )
    ).toBe(true);
    expect(confirm).not.toHaveBeenCalled();
    await act(async () =>
      tree.root.findByProps({ title: "Yes, Remove" }).props.onPress()
    );
    expect(confirm).toHaveBeenCalledTimes(1);
    await act(async () =>
      tree.root.findByProps({ title: "No, Thanks" }).props.onPress()
    );
    expect(close).toHaveBeenCalledTimes(1);
  }
);

it.each([false, true])(
  "has a working top-right X without removing the item, dark=%s",
  async (dark) => {
    mockDark = dark;
    await act(async () => {
      tree = create(
        <WishlistRemovalDialog visible onConfirm={confirm} onClose={close} />
      );
    });
    const x = tree.root.findByProps({
      accessibilityLabel: "Close wishlist confirmation",
    });
    expect(StyleSheet.flatten(x.props.style)).toEqual(
      expect.objectContaining({ position: "absolute", top: 12, right: 12 })
    );
    expect(x.findAllByType("CloseIcon" as never)).toHaveLength(1);
    await act(async () => x.props.onPress());
    expect(close).toHaveBeenCalledTimes(1);
    expect(confirm).not.toHaveBeenCalled();
  }
);
