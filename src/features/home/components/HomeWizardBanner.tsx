import { AppImage } from "@/components/AppImage";
import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { AppText } from "../../../components/shared";
import { Images } from "../../../assets";
import { HOME_STRINGS } from "../../../config/strings/home.strings";
import { FONTS } from "../../../common/typography";
import { useIsDark } from "../../../hooks/useTheme";
import { APP_COLORS } from "../../../../theme/colors";
import { Radius } from "../../../design";

/** Figma 8016:33111 surface-brand-2-accent — #C1D8DB (sampled from the Home frame render) */
const BANNER_BG = "#C1D8DB";
/**
 * Figma text-icon-primary (#091B21). The banner background is a fixed light
 * colour in light mode; dark mode uses the supplied night palette.
 */
const BANNER_TEXT_COLOR = "#091B21";

type Props = {
  onPress: () => void;
};

/**
 * Step-by-step wizard entry — Figma 8016:33111 "Banner op2".
 * 335×64 at a 375pt screen: bird art 72×56 on the left, copy + 20pt chevron
 * (12pt gap) filling the rest with 16pt right padding.
 * Responsive: full width of its parent, and min-height (not fixed height) so
 * the copy can wrap to more lines on narrow screens instead of being clipped.
 */
export const HomeWizardBanner: React.FC<Props> = ({ onPress }) => {
  const isDark = useIsDark();
  const textColor = isDark ? APP_COLORS.homeTextDark : BANNER_TEXT_COLOR;
  const title = HOME_STRINGS.discovery.wizardBanner.title;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={[
        styles.banner,
        { backgroundColor: isDark ? APP_COLORS.homeCardDark : BANNER_BG },
      ]}
    >
      <AppImage
        source={isDark ? Images.homeWizardBannerDark : Images.homeWizardBanner}
        style={styles.wizardArt}
        resizeMode="contain"
      />
      <View style={styles.copyRow}>
        {/* Figma Body/14px/SemiBold — Satoshi 700, 14/20, flex: 1 0 0 */}
        <AppText
          variant="body14"
          allowFontScaling={false}
          style={[styles.title, { color: textColor }]}
        >
          {title}
        </AppText>
        <MaterialIcons name="chevron-right" size={20} color={textColor} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  banner: {
    width: "100%",
    minHeight: 64,
    borderRadius: Radius.sm,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingVertical: 12,
    paddingRight: 16,
    /** Room for the 72pt bird art on the left */
    paddingLeft: 72,
  },
  /** Figma: 72×56, flush left, sits 1pt past the bottom edge */
  wizardArt: {
    position: "absolute",
    left: 0,
    bottom: -1,
    width: 72,
    height: 56,
  },
  copyRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  /** Body/14px/SemiBold: flex 1 0 0 so the text takes the remaining width */
  title: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    fontFamily: FONTS.bold,
    fontStyle: "normal",
    fontSize: 14,
    lineHeight: 20,
    color: BANNER_TEXT_COLOR,
  },
});
