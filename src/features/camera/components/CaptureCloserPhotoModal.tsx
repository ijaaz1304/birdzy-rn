import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { Modal } from "../../../molecules/Modal/Modal";
import { useIsDark, useTheme } from "../../../hooks/useTheme";
import { FONTS } from "../../../common/typography";
import Close from "../../../assets/capture-figma/close.svg";
import CloseDark from "../../../assets/capture-figma/close-dark.svg";

type Props = { visible: boolean; onClose: () => void; onShow: () => void };
export function CaptureCloserPhotoModal({ visible, onClose, onShow }: Props) {
  const { colors } = useTheme();
  const dark = useIsDark();
  const { width } = useWindowDimensions();
  const CloseIcon = dark ? CloseDark : Close;
  return (
    <Modal
      visible={visible}
      onClose={onClose}
      onShow={onShow}
      backdropOpacity={0.6}
      backdropColor="#000000"
      closeOnBackdropPress={false}
      contentStyle={StyleSheet.flatten([
        styles.card,
        {
          width: Math.min(335, width - 40),
          backgroundColor: colors.surfacePrimary,
        },
      ])}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          Capture a Closer Photo
        </Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Take a closer photo of the bird clearly to help identify it more
          accurately.
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close capture photo tip"
        onPress={onClose}
        hitSlop={8}
        style={[
          styles.close,
          { backgroundColor: dark ? "#171717" : "#F6F6F6" },
        ]}
      >
        <CloseIcon />
      </Pressable>
      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Got it"
          onPress={onClose}
          style={[styles.button, { backgroundColor: colors.primaryCTA }]}
        >
          <Text style={[styles.buttonText, { color: "#FFFFFF" }]}>Got it</Text>
        </Pressable>
      </View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  card: { padding: 0, borderRadius: 16, overflow: "hidden" },
  header: {
    paddingTop: 44,
    paddingBottom: 16,
    paddingHorizontal: 20,
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 20,
    lineHeight: 28,
    textAlign: "center",
  },
  body: {
    fontFamily: FONTS.regular,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: -0.16,
    textAlign: "center",
  },
  close: {
    position: "absolute",
    top: 16,
    right: 16,
    width: 24,
    height: 24,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  footer: { paddingTop: 16, paddingBottom: 20, paddingHorizontal: 20 },
  button: {
    borderRadius: 24,
    paddingVertical: 10,
    alignItems: "center",
  },
  buttonText: { fontFamily: FONTS.medium, fontSize: 16, lineHeight: 24 },
});
