import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "../../../atoms";
import { useTheme, useIsDark } from "../../../hooks/useTheme";
import { EXPLORE_COLORS } from "../content/explore.colors";
import { EXPLORE_COPY } from "../content/explore.strings";
import type { ExploreTab } from "../services/explore.api.types";

type Props = {
  activeTab: ExploreTab;
  /** The number shown after each label; null shows the label alone. */
  counts: Record<ExploreTab, number | null>;
  /** Spotted Now is a lower bound ("12+"), because part of the group is still loading. */
  spottedNowIsMinimum?: boolean;
  onSelect: (tab: ExploreTab) => void;
  /** Space left and right of the whole bar. */
  horizontalMargin?: number;
};

const TABS: { id: ExploreTab; label: string }[] = [
  { id: "growingNow", label: EXPLORE_COPY.spottedNow },
  { id: "yearRound", label: EXPLORE_COPY.yearRound },
];

/**
 * Spotted Now / Year-round switch. Each tab takes half of the row with its
 * text centred, and the active tab is underlined across its whole half.
 */
export const ExploreTabBar: React.FC<Props> = ({
  activeTab,
  counts,
  spottedNowIsMinimum = false,
  onSelect,
  horizontalMargin = 0,
}) => {
  const theme = useTheme();
  const isDark = useIsDark();
  const activeColor = isDark ? theme.colors.textBrand : EXPLORE_COLORS.activeTab;
  const inactiveColor = isDark
    ? theme.colors.textSecondary
    : EXPLORE_COLORS.inactiveTab;

  return (
    <View style={[styles.bar, { paddingHorizontal: horizontalMargin }]}>
      {TABS.map(({ id, label }) => {
        const count = counts[id];
        const active = activeTab === id;
        return (
          <TouchableOpacity
            key={id}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[
              styles.tab,
              active && { borderBottomColor: activeColor },
            ]}
            onPress={() => onSelect(id)}
          >
            <Text
              variant="body"
              weight={active ? "medium" : "normal"}
              style={[
                styles.label,
                { color: active ? activeColor : inactiveColor },
              ]}
            >
              {label}
              {count != null
                ? ` (${count}${
                    id === "growingNow" && spottedNowIsMinimum ? "+" : ""
                  })`
                : ""}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  // Figma 9376:267165: tabs 32 high (16/24 label), 16 above the card grid.
  // Space above the tabs comes from the screen (16 after the location card).
  bar: { flexDirection: "row", paddingBottom: 16 },
  tab: {
    flex: 1,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  label: {
    textAlign: "center",
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: 0,
  },
});
