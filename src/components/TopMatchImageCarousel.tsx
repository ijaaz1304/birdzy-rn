import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AccessibilityInfo,
  AppState,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useIsFocused } from "@react-navigation/native";

type Props = {
  imageUrls: string[];
  name: string;
  onPress: () => void;
  disabled?: boolean;
};

/** Database reference photos only. First interaction stops autoplay for this card. */
export function TopMatchImageCarousel({
  imageUrls,
  name,
  onPress,
  disabled,
}: Props) {
  const urlsKey = JSON.stringify(imageUrls);
  const urls = useMemo(() => JSON.parse(urlsKey) as string[], [urlsKey]);
  const scroll = useRef<ScrollView>(null);
  const index = useRef(0);
  const touched = useRef(false);
  const [interacted, setInteracted] = useState(false);
  const [failed, setFailed] = useState<string[]>([]);
  const [active, setActive] = useState(AppState.currentState === "active");
  const [reduceMotion, setReduceMotion] = useState(true);
  const focused = useIsFocused();
  const visible = useMemo(
    () => urls.filter((uri) => !failed.includes(uri)),
    [urls, failed]
  );
  const stop = () => {
    touched.current = true;
    setInteracted(true);
  };

  useEffect(() => {
    index.current = 0;
    touched.current = false;
    setInteracted(false);
    setFailed([]);
    scroll.current?.scrollTo({ x: 0, animated: false });
  }, [urlsKey]);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (mounted) setReduceMotion(value);
    });
    const motion = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduceMotion
    );
    const state = AppState.addEventListener("change", (value) =>
      setActive(value === "active")
    );
    return () => {
      mounted = false;
      motion.remove();
      state.remove();
    };
  }, []);
  useEffect(() => {
    index.current = 0;
    scroll.current?.scrollTo({ x: 0, animated: false });
  }, [visible]);
  useEffect(() => {
    if (
      !focused ||
      !active ||
      reduceMotion ||
      interacted ||
      disabled ||
      visible.length < 2
    )
      return;
    const timer = setInterval(() => {
      if (touched.current) return;
      index.current = (index.current + 1) % visible.length;
      scroll.current?.scrollTo({ x: index.current * 100, animated: true });
    }, 4000);
    return () => clearInterval(timer);
  }, [focused, active, reduceMotion, interacted, disabled, visible]);

  return (
    <View style={styles.viewport} onTouchStart={stop}>
      {visible.length ? (
        <ScrollView
          ref={scroll}
          horizontal
          pagingEnabled
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          onScrollBeginDrag={stop}
          onMomentumScrollEnd={(event) => {
            index.current = Math.round(event.nativeEvent.contentOffset.x / 100);
          }}
        >
          {visible.map((uri, i) => (
            <Pressable
              key={uri}
              disabled={disabled}
              onPress={() => {
                stop();
                onPress();
              }}
              accessibilityRole="button"
              accessibilityLabel={`View ${name} photo ${i + 1} of ${
                visible.length
              }`}
            >
              <Image
                source={{ uri }}
                style={styles.photo}
                resizeMode="cover"
                onError={() =>
                  setFailed((previous) =>
                    previous.includes(uri) ? previous : [...previous, uri]
                  )
                }
              />
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.label}>No image</Text>
        </View>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  viewport: {
    width: 100,
    height: 100,
    borderRadius: 8,
    overflow: "hidden",
    flexShrink: 0,
  },
  photo: { width: 100, height: 100 },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#333333",
  },
  label: { color: "#FFFFFF", fontSize: 12 },
});
