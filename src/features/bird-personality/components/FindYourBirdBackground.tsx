import { AppImage } from "@/components/AppImage";
import React from "react";
import { StyleSheet, View } from "react-native";
import { Images } from "../../../assets";
import { useTheme } from "../../../hooks/useTheme";

/** common_bg.webp — 1500×3248; anchor to bottom like auth/onboarding art. */

export function FindYourBirdBackground() {
  const theme = useTheme();
  const isDark = theme.mode === "dark";
  return (
    <View
      style={[styles.backgroundHost, { backgroundColor: theme.colors.surface }]}
      pointerEvents="none"
    >
      <AppImage
        source={isDark ? Images.commonBgDark : Images.commonBg}
        style={styles.background}
        resizeMode="cover"
        preferRNImage
        fadeDuration={0}
      />
    </View>
  );
}

/** @deprecated Use FindYourBirdBackground */
export const FindYourMushroomBackground = FindYourBirdBackground;

const styles = StyleSheet.create({
  backgroundHost: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
    overflow: "hidden",
  },
  background: {
    position: "absolute",
    left: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
  },
});
