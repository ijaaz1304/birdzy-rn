import React from "react";
import { act, create, ReactTestRenderer } from "react-test-renderer";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

const mockDims = { width: 360, height: 800, scale: 3, fontScale: 2 };
jest.mock("react-native/Libraries/Utilities/useWindowDimensions", () => ({
  __esModule: true,
  default: () => mockDims,
}));
jest.mock("../../src/components/AppImage", () => ({
  AppImage: "AppImage",
  AppImageBackground: "AppImageBackground",
}));
jest.mock("../../src/assets", () => ({ Images: new Proxy({}, { get: () => 1 }) }));
jest.mock("react-native-vector-icons/Feather", () => "Feather");
jest.mock("react-native-linear-gradient", () => "LinearGradient");

import { ThemeContext } from "../../src/app/ThemeProvider";
import { themes } from "../../src/design-system/themes";
import { CollectionCard } from "../../src/features/collection/components/CollectionCard";
import { EmptyCollectionContent } from "../../src/features/collection/components/EmptyCollectionContent";

let tree: ReactTestRenderer;
afterEach(async () => {
  if (tree) await act(async () => tree.unmount());
});
const flat = (n: any) => StyleSheet.flatten(n.props.style) ?? {};
const render = async (el: React.ReactElement) => {
  await act(async () => {
    tree = create(
      <ThemeContext.Provider
        value={{ theme: themes.light, themeMode: "light", setThemeMode: jest.fn() } as never}
      >
        {el}
      </ThemeContext.Provider>
    );
  });
};
const textNodes = () =>
  tree.root.findAll((n) => n.type === Text && typeof n.props.children !== "undefined");

describe("collection card (doc: card title 3 lines, labels 2 lines)", () => {
  test("title wraps to 3 lines and the count/date label to 2", async () => {
    await render(
      <CollectionCard
        item={{ name: "Birds seen on the long coastal walk", count: 12, createdAt: "25/11/2026" }}
      />
    );
    const title = textNodes().find((n) => n.props.children === "Birds seen on the long coastal walk");
    expect(title?.props.numberOfLines).toBe(3);
    const meta = textNodes().find((n) => String(n.props.children).includes("12 items"));
    expect(meta?.props.numberOfLines).toBe(2);
  });
});

describe("empty collection CTA (doc: button labels 2 lines then grow)", () => {
  test("button keeps Figma width as a minimum, never exceeds the screen, label wraps", async () => {
    await render(
      <EmptyCollectionContent subtitle="Nothing here yet" ctaLabel="Add bird" onCtaPress={jest.fn()} />
    );
    const cta = tree.root.findByType(TouchableOpacity);
    const style = flat(cta);
    expect(style.width).toBeUndefined();
    expect(style.minWidth).toBeGreaterThan(0);
    expect(style.maxWidth).toBe("100%");
    const label = textNodes().find((n) => n.props.children === "Add bird");
    expect(label?.props.numberOfLines).toBe(2);
    // Shared Text scales the line height with the font, so the label never clips.
    expect(flat(label).lineHeight).toBe(48);
  });
});

describe("edit bird text areas (doc: text grows with font size, never clips)", () => {
  const { TextInput } = jest.requireActual("react-native");
  const { TextArea } = jest.requireActual("../../src/molecules/TextArea/TextArea");
  test("typed text line height grows with the user's font size", async () => {
    await render(<TextArea label="Summary" value="A small brown bird" onChangeText={jest.fn()} />);
    const input = tree.root.findByType(TextInput);
    // Figma 20pt line height × font scale 2
    expect(flat(input).lineHeight).toBe(40);
  });
});
