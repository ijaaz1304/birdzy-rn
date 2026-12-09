import React from "react";
import TestRenderer, { act } from "react-test-renderer";
import { StyleSheet, TouchableOpacity } from "react-native";

jest.mock("@/components/AppImage", () => {
  const { View } = jest.requireActual("react-native");
  const ReactActual = jest.requireActual("react");
  return {
    AppImage: (props: object) =>
      ReactActual.createElement(View, { testID: "bannerImage", ...props }),
  };
});

jest.mock("../../src/assets", () => ({
  Images: { recordingLimitReachedBanner: 1 },
}));

import { RecordingLimitBanner } from "../../src/features/discovery/components/RecordingLimitBanner";

test("sizes the banner via the wrapper aspectRatio and fills it with explicit image width/height", () => {
  const onPress = jest.fn();
  let r!: TestRenderer.ReactTestRenderer;
  act(() => {
    r = TestRenderer.create(<RecordingLimitBanner onPress={onPress} />);
  });

  const wrap = r.root.findByType(TouchableOpacity);
  expect(StyleSheet.flatten(wrap.props.style)).toMatchObject({
    width: "100%",
    aspectRatio: 1340 / 704,
  });

  const img = r.root.findByProps({ testID: "bannerImage" });
  expect(StyleSheet.flatten(img.props.style)).toMatchObject({
    width: "100%",
    height: "100%",
  });
});
