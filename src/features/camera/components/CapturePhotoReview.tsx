import React from "react";
import {
  BackHandler,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useIsDark, useTheme } from "../../../hooks/useTheme";
import { FONTS } from "../../../common/typography";
import type { CroppedImageObject } from "../cropImageAndReturnObject";
import Back from "../../../assets/capture-figma/back.svg";
import Remove from "../../../assets/capture-figma/remove.svg";
import RemoveDark from "../../../assets/capture-figma/remove-dark.svg";

type Props = {
  images: CroppedImageObject[];
  busy?: boolean;
  onBack: () => void;
  onRemove: (index: number) => void;
  onAddAnother: () => void;
  onIdentify: () => void;
};
export function CapturePhotoReview({
  images,
  busy = false,
  onBack,
  onRemove,
  onAddAnother,
  onIdentify,
}: Props) {
  const dark = useIsDark();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.max(
    80,
    Math.min(200, width - 80, (height - insets.top - insets.bottom - 280) / 2)
  );
  const RemoveIcon = dark ? RemoveDark : Remove;
  useFocusEffect(
    React.useCallback(() => {
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        if (!busy) onBack();
        return true;
      });
      return () => sub.remove();
    }, [onBack, busy])
  );
  return (
    <View
      style={[
        styles.screen,
        {
          backgroundColor: dark ? "#171717" : "#111111",
          paddingTop: insets.top,
          paddingBottom: Math.max(insets.bottom, 8),
        },
      ]}
    >
      <View style={styles.header}>
        <Pressable
          disabled={busy}
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Back to camera"
          style={styles.back}
        >
          <Back />
        </Pressable>
      </View>
      <ScrollView
        contentContainerStyle={styles.photos}
        showsVerticalScrollIndicator={false}
      >
        {images.map((image, i) => (
          <View key={`${image.uri}-${i}`} style={{ width: size, height: size }}>
            <Image
              source={{
                uri: image.previewUri ?? image.uri,
              }}
              resizeMode="cover"
              accessibilityLabel={`Selected bird photo ${i + 1}`}
              style={styles.photo}
            />
            <Pressable
              disabled={busy}
              onPress={() => onRemove(i)}
              accessibilityRole="button"
              accessibilityLabel={`Remove photo ${i + 1}`}
              hitSlop={12}
              style={[
                styles.remove,
                { backgroundColor: dark ? "#1C1C1C" : "#F6F6F6" },
              ]}
            >
              <RemoveIcon />
            </Pressable>
          </View>
        ))}
      </ScrollView>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add Another Photo"
          disabled={busy}
          onPress={onAddAnother}
          style={[
            styles.action,
            {
              backgroundColor: "#FFFFFF",
              borderColor: dark ? "#333333" : "#E7E7E7",
              borderWidth: 1,
            },
          ]}
        >
          <Text style={[styles.label, { color: dark ? "#FFFFFF" : "#111111" }]}>
            Add Another Photo
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Identify Bird"
          disabled={busy}
          accessibilityState={{ disabled: busy, busy }}
          onPress={onIdentify}
          style={[
            styles.action,
            styles.identify,
            { backgroundColor: colors.primaryCTA },
          ]}
        >
          <Text style={[styles.label, { color: "#FFFFFF" }]}>
            Identify Bird
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { height: 52, paddingHorizontal: 20, justifyContent: "center" },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFFFFF1A",
    alignItems: "center",
    justifyContent: "center",
  },
  photos: {
    flexGrow: 1,
    paddingTop: 24,
    paddingBottom: 96,
    alignItems: "center",
    justifyContent: "center",
    gap: 32,
  },
  photo: {
    width: "100%",
    height: "100%",
    borderWidth: 1,
    borderColor: "#888888",
    borderRadius: 8,
  },
  remove: {
    position: "absolute",
    width: 20,
    height: 20,
    right: -8,
    top: -10,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  actions: { paddingHorizontal: 19, paddingBottom: 8, gap: 12 },
  action: {
    minHeight: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  identify: { backgroundColor: "#C7630C" },
  label: { fontFamily: FONTS.medium, fontSize: 16, lineHeight: 24 },
});
