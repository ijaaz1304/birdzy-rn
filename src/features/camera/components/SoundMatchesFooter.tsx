import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Text } from "../../../atoms";
import { FONTS } from "../../../common/typography";
import { CAMERA_STRINGS } from "../../../config/strings/camera.strings";
import { Radius } from "../../../design";
import { useTheme } from "../../../hooks/useTheme";

type Props = {
  onSave: () => void;
  onReport: () => void;
  /** When true, cant-find block is rendered elsewhere (e.g. pinned footer). */
  hideCantFind?: boolean;
};

const copy = CAMERA_STRINGS.sound;

export function SoundCantFindSection({
  onSave,
  onReport,
}: Pick<Props, "onSave" | "onReport">) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.cantFind,
        {
          backgroundColor: theme.colors.surfaceSecondary,
          borderColor: theme.colors.border0,
        },
      ]}
    >
      <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
        {copy.cantFindTitle}
      </Text>
      <Text style={[styles.body, { color: theme.colors.textSecondary }]}>
        {copy.cantFindBody}
      </Text>
      <TouchableOpacity
        onPress={onSave}
        activeOpacity={0.85}
        style={[styles.save, { backgroundColor: theme.colors.primaryCTA }]}
      >
        <Text numberOfLines={2} style={styles.saveLabel}>
          {copy.saveRecording}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onReport} style={styles.reportBtn}>
        <Text
          numberOfLines={2}
          style={[styles.report, { color: theme.colors.primaryCTA }]}
        >
          {copy.reportNoMatches}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

export function SoundMatchesFooter({
  onSave,
  onReport,
  hideCantFind = false,
}: Props) {
  if (hideCantFind) return null;

  return <SoundCantFindSection onSave={onSave} onReport={onReport} />;
}

/** Figma "Base" box under sound matches (8908:89892): left-aligned copy, full-width actions. */
const styles = StyleSheet.create({
  cantFind: {
    marginTop: 8,
    borderRadius: Radius.sm,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 16,
    gap: 8,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    lineHeight: 24,
  },
  body: {
    fontFamily: FONTS.regular,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: -0.16,
  },
  save: {
    marginTop: 8,
    alignSelf: "stretch",
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  saveLabel: {
    textAlign: "center",
    fontFamily: FONTS.bold,
    fontSize: 16,
    lineHeight: 20,
    color: "#FFFFFF",
  },
  reportBtn: {
    alignSelf: "stretch",
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  report: {
    textAlign: "center",
    fontFamily: FONTS.bold,
    fontSize: 16,
    lineHeight: 20,
  },
});
