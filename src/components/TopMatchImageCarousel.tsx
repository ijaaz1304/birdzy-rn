import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  SynchronizedMatchAutoplay,
  useMatchAutoplay,
} from "./SynchronizedMatchAutoplay";

const PAGE = 100;
type Props = {
  imageUrls: string[];
  name: string;
  onPress: () => void;
  disabled?: boolean;
  autoplayPaused?: boolean | React.RefObject<boolean>;
};

/** Screen providers synchronize every card; standalone usages retain their own clock. */
export function TopMatchImageCarousel(props: Props) {
  const clock = useMatchAutoplay();
  return clock ? (
    <Carousel {...props} />
  ) : (
    <SynchronizedMatchAutoplay expectedCount={1} paused={props.autoplayPaused}>
      <Carousel {...props} />
    </SynchronizedMatchAutoplay>
  );
}

function Carousel({ imageUrls, name, onPress, disabled }: Props) {
  const clock = useMatchAutoplay()!;
  const { register } = clock;
  const urlsKey = JSON.stringify(imageUrls);
  const urls = useMemo(() => JSON.parse(urlsKey) as string[], [urlsKey]);
  const [failed, setFailed] = useState<string[]>([]);
  const visible = useMemo(
    () => urls.filter((uri) => !failed.includes(uri)),
    [urls, failed]
  );
  const count = visible.length;
  // Decoded loop copies allow last -> first to slide, then rebase to identical pixels.
  const slots = useMemo(
    () => (count > 1 ? [visible[count - 1], ...visible, visible[0]] : visible),
    [visible, count]
  );
  const [position, setPosition] = useState(
    count > 1 ? (clock.step % count) + 1 : 0
  );
  const initialOffset = useRef({ x: position * PAGE, y: 0 }).current;
  const nativePosition = useRef(position);
  const scroll = useRef<ScrollView>(null);
  const touched = useRef(false);
  const [interacted, setInteracted] = useState(false);
  const initialized = useRef(false);
  const lastStep = useRef(clock.step);
  const token = useRef({}).current;
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});
  const loadedPhoto = useCallback((key: string, ready: boolean) => {
    setLoaded((previous) =>
      previous[key] === ready ? previous : { ...previous, [key]: ready }
    );
  }, []);
  useEffect(() => {
    touched.current = false;
    setInteracted(false);
    setFailed([]);
  }, [urlsKey]);

  useEffect(() => {
    if (touched.current || disabled || !clock.enabled) return;
    const target = count > 1 ? (clock.step % count) + 1 : 0;
    const advance = initialized.current && clock.step === lastStep.current + 1;
    if (advance && nativePosition.current === count + 1 && count > 1) {
      scroll.current?.scrollTo({ x: PAGE, animated: false });
      nativePosition.current = 1;
    }
    const destination =
      advance && nativePosition.current === count && target === 1
        ? count + 1
        : target;
    if (destination !== nativePosition.current || !initialized.current) {
      nativePosition.current = destination;
      setPosition(destination);
      scroll.current?.scrollTo({
        x: destination * PAGE,
        animated: advance && count > 1,
      });
    }
    lastStep.current = clock.step;
  }, [clock.step, clock.enabled, count, urlsKey, disabled]);

  const slotKey = (i: number) => `${i}:${slots[i]}`;
  const anchor = Math.max(0, Math.min(slots.length - 1, position));
  const next = Math.min(anchor + 1, slots.length - 1);
  const ready =
    count < 2 ||
    interacted ||
    Boolean(disabled) ||
    (loaded[slotKey(anchor)] &&
      loaded[slotKey(next)] &&
      (anchor < count || loaded[slotKey(1)]));
  useEffect(() => {
    register(token, Boolean(ready));
  }, [register, token, ready]);
  useEffect(() => () => register(token), [register, token]);
  const stop = () => {
    touched.current = true;
    setInteracted(true);
  };
  const onMomentumEnd = (event: {
    nativeEvent: { contentOffset: { x: number } };
  }) => {
    let page = Math.round(event.nativeEvent.contentOffset.x / PAGE);
    if (count > 1 && (page === 0 || page === count + 1)) {
      page = page === 0 ? count : 1;
      scroll.current?.scrollTo({ x: page * PAGE, animated: false });
    }
    nativePosition.current = page;
    setPosition(page);
  };
  const window = new Set([anchor - 1, anchor, anchor + 1]);
  if (count > 1 && anchor >= count) {
    window.add(1);
    if (anchor === count + 1) window.add(2);
  }
  return (
    <View style={styles.viewport}>
      {count ? (
        <ScrollView
          ref={scroll}
          testID={`top-match-carousel-${name}`}
          contentOffset={initialOffset}
          horizontal
          pagingEnabled
          directionalLockEnabled
          showsHorizontalScrollIndicator={false}
          onLayout={() => {
            scroll.current?.scrollTo({
              x: nativePosition.current * PAGE,
              animated: false,
            });
            initialized.current = true;
          }}
          onScrollBeginDrag={stop}
          onScroll={(event) => {
            if (touched.current)
              setPosition(Math.round(event.nativeEvent.contentOffset.x / PAGE));
          }}
          scrollEventThrottle={32}
          onMomentumScrollEnd={onMomentumEnd}
        >
          {slots.map((uri, i) => {
            const clone = count > 1 && (i === 0 || i === count + 1);
            const logical = count > 1 ? (i - 1 + count) % count : 0;
            return (
              <Pressable
                key={`${i}:${uri}`}
                style={styles.photo}
                disabled={disabled}
                onPress={() => {
                  stop();
                  onPress();
                }}
                accessible={!clone}
                accessibilityElementsHidden={clone}
                importantForAccessibility={
                  clone ? "no-hide-descendants" : "auto"
                }
                accessibilityRole="button"
                accessibilityLabel={`View ${name} photo ${
                  logical + 1
                } of ${count}${clone ? " loop preview" : ""}`}
              >
                {window.has(i) ? (
                  <CarouselPhoto
                    uri={uri}
                    photoKey={`${i}:${uri}`}
                    onReady={loadedPhoto}
                    onError={() =>
                      setFailed((previous) =>
                        previous.includes(uri) ? previous : [...previous, uri]
                      )
                    }
                  />
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.label}>No image</Text>
        </View>
      )}
    </View>
  );
}
function CarouselPhoto({
  uri,
  photoKey,
  onReady,
  onError,
}: {
  uri: string;
  photoKey: string;
  onReady: (key: string, ready: boolean) => void;
  onError: () => void;
}) {
  useEffect(() => () => onReady(photoKey, false), [photoKey, onReady]);
  return (
    <Image
      testID={`top-match-photo-${photoKey}`}
      source={{ uri }}
      style={styles.photo}
      resizeMode="cover"
      resizeMethod="resize"
      fadeDuration={0}
      onLoad={() => onReady(photoKey, true)}
      onError={onError}
    />
  );
}
const styles = StyleSheet.create({
  viewport: {
    width: PAGE,
    height: PAGE,
    borderRadius: 8,
    overflow: "hidden",
    flexShrink: 0,
  },
  photo: { width: PAGE, height: PAGE },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#333333",
  },
  label: { color: "#FFFFFF", fontSize: 12 },
});
