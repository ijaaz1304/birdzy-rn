import React from "react";
import { act, create } from "react-test-renderer";
import { TouchableOpacity } from "react-native";
import { WizardCalendar } from "../../src/features/discovery/components/WizardCalendar";
jest.mock("../../src/hooks/useTheme", () => ({
  useTheme: () => require("../../src/design-system/themes").lightTheme,
}));
jest.mock("../../src/atoms", () => ({ Text: require("react-native").Text }));
jest.mock("react-native-vector-icons/MaterialIcons", () => "MaterialIcons");
it("allows today and previous dates, disables future dates and next month", async () => {
  jest.useFakeTimers().setSystemTime(new Date(2026, 11, 15, 12));
  const onSelect = jest.fn();
  let tree: ReturnType<typeof create>;
  await act(async () => {
    tree = create(
      <WizardCalendar
        selectedIso="2026-12-15"
        onSelect={onSelect}
        onResetToday={jest.fn()}
        resetLabel="Today"
      />
    );
  });
  const day = (iso: string) =>
    tree!.root
      .findAllByType(TouchableOpacity)
      .find((n) => n.props.accessibilityLabel === iso)!;
  expect(day("2026-12-15").props.disabled).toBe(false);
  expect(day("2026-12-14").props.disabled).toBe(false);
  expect(day("2026-12-16").props.disabled).toBe(true);
  await act(async () => day("2026-12-16").props.onPress());
  expect(onSelect).not.toHaveBeenCalled();
  await act(async () => day("2026-12-14").props.onPress());
  expect(onSelect).toHaveBeenCalledWith("2026-12-14");
  expect(
    tree!.root
      .findAllByType(TouchableOpacity)
      .find((n) => n.props.accessibilityLabel === "Next month")!.props.disabled
  ).toBe(true);
  await act(async () => tree!.unmount());
  jest.useRealTimers();
});
