/**
 * Saved-sound note field (Figma 8913:91056 filled / 10196:67341 empty).
 * White bordered textfield with Note label + edit affordance.
 */

import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { SoundLibraryEditIcon } from "../../../assets";
import { Text } from "../../../atoms";
import { FONTS } from "../../../common/typography";
import { CAMERA_STRINGS } from "../../../config/strings/camera.strings";
import { Radius } from "../../../design";
import { useTheme } from "../../../hooks/useTheme";

type Props = {
  note: string;
  onPressEdit: () => void;
};

const copy = CAMERA_STRINGS.sound;

/** Light brand-1 accent from Figma Textarea wrapper (#EDE4EF). */
const LIGHT_NOTE_ACCENT = "#EDE4EF";

export function SoundRecordingNoteCard({ note, onPressEdit }: Props) {
  const theme = useTheme();
  const colors = theme.colors;
  const isDark = theme.mode === "dark";
  const trimmed = note.trim();
  const hasNote = trimmed.length > 0;

  return (
    <View
      style={[
        styles.accent,
        {
          backgroundColor: isDark
            ? colors.surfaceBrandGreen ?? "#072C38"
            : LIGHT_NOTE_ACCENT,
        },
      ]}
    >
      <TouchableOpacity
        onPress={onPressEdit}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={
          hasNote ? "Edit note" : copy.noteEmptyPlaceholder
        }
        style={[
          styles.field,
          {
            backgroundColor: colors.surfacePrimary,
            borderColor: colors.border0,
          },
        ]}
      >
        <View style={styles.header}>
          <Text style={[styles.label, { color: colors.textPrimary }]}>
            {copy.noteLabel}
          </Text>
          <View style={styles.editIcon}>
            <SoundLibraryEditIcon
              width={14.8333}
              height={14.8333}
              color={isDark ? "#FFFFFF" : "#5D5D5D"}
            />
          </View>
        </View>
        <Text
          allowFontScaling={false}
          numberOfLines={1}
          ellipsizeMode="tail"
          style={[
            styles.body,
            {
              color: hasNote ? colors.textSecondary : colors.textTertiary,
            },
          ]}
        >
          {hasNote ? trimmed : copy.noteEmptyPlaceholder}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  accent: {
    borderRadius: Radius.md,
    width: "100%",
  },
  field: {
    width: "100%",
    minHeight: 64,
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 4,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
  },
  label: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    lineHeight: 16,
  },
  editIcon: {
    width: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    fontFamily: FONTS.regular,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: -0.16,
    width: "100%",
  },
});
