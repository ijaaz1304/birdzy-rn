import VolumeOff from "../../../assets/identification/figma/volume-off-light.svg";
import VolumeHigh from "../../../assets/identification/figma/volume-high-light.svg";
import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { SoundLibraryPlayIcon } from "../../../assets";
import { HIT_SLOP } from "../../../constants/uiConstants";
import { useTheme } from "../../../hooks/useTheme";

type Props = {
  isPlaying: boolean;
  volumeToggle?: boolean;
  onPress: () => void;
  size?: number;
  accessibilityLabel?: string;
};

export function SoundPlayButton({
  isPlaying,
  volumeToggle = false,
  onPress,
  size = 40,
  accessibilityLabel,
}: Props) {
  const theme = useTheme();
  const iconSize = Math.round(size * 0.6);

  return (
    <TouchableOpacity
      onPress={(event) => {
        event?.stopPropagation();
        onPress();
      }}
      activeOpacity={0.85}
      hitSlop={HIT_SLOP.SMALL}
      style={[
        styles.btn,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: volumeToggle ? "#FFFFFF" : theme.colors.primaryCTA,
          overflow: "hidden",
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={
        accessibilityLabel ?? (isPlaying ? "Pause sound" : "Play sound")
      }
    >
      {volumeToggle ? (
        isPlaying ? (
          <VolumeHigh />
        ) : (
          <VolumeOff />
        )
      ) : isPlaying ? (
        <View style={styles.pauseGlyph}>
          <View
            style={[styles.pauseBar, { height: Math.round(size * 0.35) }]}
          />
          <View
            style={[styles.pauseBar, { height: Math.round(size * 0.35) }]}
          />
        </View>
      ) : (
        <SoundLibraryPlayIcon
          width={iconSize}
          height={iconSize}
          color="#FFFFFF"
        />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  pauseGlyph: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  pauseBar: {
    width: 4,
    borderRadius: 1,
    backgroundColor: "#FFFFFF",
  },
});
