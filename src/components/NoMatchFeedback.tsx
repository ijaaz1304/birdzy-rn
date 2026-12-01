import { useToast } from "../hooks/useToast";
import React, { useState, useRef } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { ReportModal } from "../molecules/ReportModal/ReportModal";
import { sendRatingFeedback } from "../services/rating/ratingFeedback.service";
type Palette = {
  surfaceBrand2Accent?: string;
  surfacePrimary?: string;
  surface?: string;
  border0?: string;
  textPrimary?: string;
  textSecondary?: string;
  textDescription?: string;
};
export function NoMatchFeedback({
  names,
  colors,
}: {
  names: string[];
  colors: Palette;
}) {
  const { showToast } = useToast();
  const [visible, setVisible] = useState(false);
  const sending = useRef(false);
  const submit = async (message: string) => {
    if (sending.current || !message.trim()) return;
    sending.current = true;
    setVisible(false);
    const payload = `No matching bird. Shown matches: ${names.join(
      ", "
    )}\n${message}`;
    try {
      await sendRatingFeedback({ domain: "Birds", message: payload });
      showToast("Thanks — we received your report.", "success");
    } catch {
      Alert.alert(
        "Report failed",
        "Failed to submit report. Please try again."
      );
    } finally {
      sending.current = false;
    }
  };
  return (
    <>
      <View
        style={[
          styles.card,
          {
            backgroundColor:
              colors.surfaceBrand2Accent ?? colors.surface ?? "#F6F6F6",
          },
        ]}
      >
        <View style={{ gap: 4 }}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            Still can’t find your bird?
          </Text>
          <Text
            style={[
              styles.body,
              { color: colors.textSecondary ?? colors.textDescription },
            ]}
          >
            Let Birdzy AI know. The bird you’re seeing may not be in our
            database yet. Your response will help improve Birdzy AI’s accuracy.
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Report no matches"
          onPress={() => setVisible(true)}
          style={[
            styles.button,
            {
              backgroundColor: colors.surfacePrimary ?? colors.surface,
              borderColor: colors.border0 ?? "#E7E7E7",
            },
          ]}
        >
          <Text style={[styles.label, { color: colors.textPrimary }]}>
            Report no matches
          </Text>
        </Pressable>
      </View>
      <ReportModal
        visible={visible}
        onClose={() => setVisible(false)}
        title="Report no matches"
        description="Tell us about the bird you photographed so we can improve identification."
        onSubmit={submit}
      />
    </>
  );
}
const styles = StyleSheet.create({
  card: { marginTop: 12, padding: 20, borderRadius: 12, gap: 16 },
  title: { fontFamily: "Satoshi-Bold", fontSize: 18, lineHeight: 24 },
  body: { fontFamily: "Satoshi-Regular", fontSize: 14, lineHeight: 20 },
  button: {
    minHeight: 32,
    paddingVertical: 5,
    alignSelf: "stretch",
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  label: { fontFamily: "Satoshi-Medium", fontSize: 14, lineHeight: 20 },
});
