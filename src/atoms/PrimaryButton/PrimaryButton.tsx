import { getDarkPrimaryCtaStyle } from "../../design-system/modalTokens";
import React from "react";
import { TouchableOpacity, Text, StyleSheet, TextStyle, ViewStyle } from "react-native";
import { useTheme } from "../../hooks/useTheme";

import { FONTS } from "../../common/typography";

export interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textColor?: string;
  /** Optional label style override (e.g. Figma Button/16 Medium). */
  textStyle?: TextStyle;
  testID?: string;
}

export const PrimaryButton = ({
  title,
  onPress,
  disabled = false,
  loading,
  style,
  textColor,
  textStyle,
  testID,
}: PrimaryButtonProps) => {
  const theme = useTheme();
  const bgColor = style?.backgroundColor ?? (theme.mode === "dark" ? theme.colors.primaryCTA : theme.colors.primary);
  const color = textColor ?? theme.colors.onPrimary;

  return (
    <TouchableOpacity
      testID={testID}
      accessibilityRole="button"
      style={[
        styles.btn,
        { backgroundColor: bgColor, borderRadius: theme.radius.button },
        getDarkPrimaryCtaStyle(theme),
        style,
      ]}
      onPress={onPress}
      disabled={disabled || !!loading}
      activeOpacity={disabled || loading ? 1 : 0.7}
    >
      <Text
        style={[
          styles.text,
          { color },
          theme.mode === "dark" && { fontFamily: FONTS.medium, lineHeight: 24 },
          textStyle,
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  btn: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 24,
  },
  text: {
    fontSize: 16,
    fontFamily: FONTS.bold,
  },
});
