import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { ScrollView, StyleSheet, Text } from "react-native";

const mockDims = { width: 360, height: 800, scale: 3, fontScale: 2 };
jest.mock("react-native/Libraries/Utilities/useWindowDimensions", () => ({
  __esModule: true,
  default: () => mockDims,
}));
jest.mock("../../src/components/AppImage", () => ({ AppImage: "AppImage" }));
jest.mock("../../src/assets", () => ({ Images: new Proxy({}, { get: () => 1 }) }));
jest.mock("react-native-vector-icons/MaterialIcons", () => "MaterialIcons");
jest.mock("react-native-vector-icons/Feather", () => "Feather");
jest.mock("react-native-vector-icons/Ionicons", () => "Ionicons");

import { ThemeContext } from "../../src/app/ThemeProvider";
import { themes } from "../../src/design-system/themes";
import { NoBirdDetectedModal } from "../../src/features/camera/components/BirdSoundErrorModals";

let tree: ReactTestRenderer;
afterEach(async () => {
  if (tree) await act(async () => tree.unmount());
});
const flat = (n: any) => StyleSheet.flatten(n.props.style) ?? {};

describe("sound error dialog (doc: dialogs adapt to content, max height, scroll only on overflow)", () => {
  test("card is capped to the screen and its content sits in a scroll view", async () => {
    await act(async () => {
      tree = create(
        <ThemeContext.Provider
          value={{ theme: themes.light, themeMode: "light", setThemeMode: jest.fn() } as never}
        >
          <NoBirdDetectedModal visible onClose={jest.fn()} onRetry={jest.fn()} />
        </ThemeContext.Provider>
      );
    });
    const scroll = tree.root.findByType(ScrollView);
    // nearest ancestor that carries the card style
    let card: any = scroll.parent;
    while (card && flat(card).maxHeight === undefined) card = card.parent;
    expect(flat(card)).toMatchObject({ maxHeight: "100%" });
    expect(flat(card).height).toBeUndefined();
    expect(scroll.props.bounces).toBe(false);
    // title and message wrap freely (no line cap)
    scroll.findAllByType(Text).slice(0, 2).forEach((t) => {
      expect(t.props.numberOfLines).toBeUndefined();
    });
  });
});
