/**
 * Empty collection state — Figma: Collection / Mushrooms detail / Empty
 * Used for Private Collection, Identified, Wishlist, and custom collections.
 */

import { AppImage } from "@/components/AppImage";
import React, { useMemo } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import Feather from "react-native-vector-icons/Feather";
import { useTheme } from "../../../hooks/useTheme";
import { Text } from "../../../atoms";
import { Images } from "../../../assets";
import { APP_COLORS } from "../../../config/colors";
import { FONTS } from "../../../common/typography";

import { spacing } from "../../../design-system/spacing";

/** Figma: Collection / Mushrooms detail / Empty — illustration (scaled down for mobile). */
const EMPTY_IMAGE_WIDTH = 220;
const EMPTY_IMAGE_HEIGHT = 197;

export interface EmptyCollectionContentProps {
  /** Optional — Figma collection empty state uses subtitle + CTA only. */
  title?: string;
  subtitle?: string;
  ctaLabel: string;
  onCtaPress: () => void;
  /** Height covered by a floating bottom bar (e.g. the tab bar); kept clear so the CTA is never hidden. */
  bottomInset?: number;
}

export const EmptyCollectionContent: React.FC<EmptyCollectionContentProps> = ({
  title,
  subtitle,
  ctaLabel,
  onCtaPress,
  bottomInset = 0,
}) => {
  const { width: windowWidth, fontScale } = useWindowDimensions();
  const theme = useTheme();
  const colors = theme.colors;
  const ctaTextColor = APP_COLORS.modalTextOnPrimary;

  const imageSize = useMemo(() => {
    const availableWidth = windowWidth - spacing[6] * 2;
    const width = Math.min(availableWidth, EMPTY_IMAGE_WIDTH);
    // Doc (empty states): prioritise content over the illustration — shrink it as text grows (min 40%).
    const shrink = Math.min(1, Math.max(0.4, 0.9 / Math.max(1, fontScale)));
    const height = Math.round(
      width * shrink * (EMPTY_IMAGE_HEIGHT / EMPTY_IMAGE_WIDTH)
    );
    return { width: Math.round(width * shrink), height, ctaMinWidth: width };
  }, [windowWidth, fontScale]);

  /** Empty collection inside a collection — no_mushroom.webp */
  const emptyImage = Images.emptyCatalogue;

  return (
    // Scroll is only a fallback: content fits at most sizes because the illustration shrinks first.
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.container,
        // Large text: less top space so the Add button stays on screen.
        fontScale > 1.2 && {
          paddingTop: spacing[2],
          justifyContent: "flex-start",
        },
        // Centre within the visible area only — not behind the floating tab bar (display size shrinks height).
        bottomInset > 0 && { paddingBottom: spacing[8] + bottomInset },
      ]}
      showsVerticalScrollIndicator={false}
      bounces={false}
    >
      <AppImage
        source={emptyImage}
        style={[
          styles.image,
          { width: imageSize.width, height: imageSize.height },
        ]}
        resizeMode="contain"
      />
      {title ? (
        <Text
          variant="title"
          size="medium"
          weight="bold"
          color="textPrimary"
          style={styles.title}
        >
          {title}
        </Text>
      ) : null}
      {subtitle ? (
        <Text
          variant="body"
          size="large"
          color="textSecondary"
          style={styles.subtitle}
        >
          {subtitle}
        </Text>
      ) : null}
      <TouchableOpacity
        style={[
          styles.ctaButton,
          {
            backgroundColor: colors.surfaceBrand,
            // Figma width at default text; grows (never past the screen) when the label needs more room.
            minWidth: imageSize.ctaMinWidth,
          },
        ]}
        onPress={onCtaPress}
        activeOpacity={0.85}
      >
        <Feather name="plus" size={22} color={ctaTextColor} />
        <Text numberOfLines={2} style={styles.ctaLabel}>
          {ctaLabel}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    width: "100%",
  },
  container: {
    flexGrow: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing[6],
    paddingTop: 32,
    paddingBottom: spacing[8],
  },
  image: {
    marginBottom: spacing[3],
  },
  title: {
    textAlign: "center",
    alignSelf: "stretch",
    marginBottom: spacing[2],
  },
  subtitle: {
    textAlign: "center",
    alignSelf: "stretch",
    marginBottom: spacing[6],
    maxWidth: 340,
  },
  ctaButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    maxWidth: "100%",
    gap: spacing[2],
    minHeight: 52,
    paddingHorizontal: spacing[6],
    paddingVertical: 14,
    borderRadius: 26,
  },
  ctaLabel: {
    flexShrink: 1,
    textAlign: "center",
    color: APP_COLORS.modalTextOnPrimary,
    fontFamily: FONTS.bold,
    fontSize: 16,
    lineHeight: 24,
  },
});
