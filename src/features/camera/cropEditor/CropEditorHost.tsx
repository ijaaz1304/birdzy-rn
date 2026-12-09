import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  NativeModules,
  PanResponder,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FONTS } from "../../../common/typography";
import Back from "../../../assets/capture-figma/back.svg";
import Retake from "../../../assets/capture-figma/retake.svg";
import Tick from "../../../assets/capture-figma/tick.svg";
import Confirm from "../../../assets/capture-figma/confirm.svg";
import ConfirmDark from "../../../assets/capture-figma/confirm-dark.svg";
import TickDark from "../../../assets/capture-figma/tick-dark.svg";
import { useIsDark } from "../../../hooks/useTheme";
import Frame from "../../../assets/capture-figma/frame.svg";
import {
  cropGeometry,
  cropLimits,
  fitScale,
  fullImageBox,
  initialCropBox,
  VIEWPORT_RATIO,
  INITIAL_CROP,
  moveCropCorner,
  moveCropBox,
  type CropBox,
  type CropCorner,
  type CropTransform,
  type ImageSize,
} from "./geometry";

const CORNERS: CropCorner[] = [
  "topLeft",
  "topRight",
  "bottomLeft",
  "bottomRight",
];
const CORNER_LABELS: Record<CropCorner, string> = {
  topLeft: "Top left crop corner",
  topRight: "Top right crop corner",
  bottomLeft: "Bottom left crop corner",
  bottomRight: "Bottom right crop corner",
};
/** Frame asset is 339pt for the 335pt Figma crop square (2pt stroke overhang). */
const FRAME_ASSET = 339;
const FRAME_SQUARE = 335;
const FRAME_ARM = 48; // asset units that cover one corner bracket incl. stroke
const HANDLE = 48;
const HANDLE_OUTSET = 12;
import { useCropEditorStore, type EditedCrop } from "./cropEditor.store";
import { identifyFlowError } from "../identifyFlowLog";

type Touch = { pageX: number; pageY: number };
function touchState(touches: readonly Touch[]) {
  const a = touches[0];
  const b = touches[1];
  return {
    x: b ? (a.pageX + b.pageX) / 2 : a.pageX,
    y: b ? (a.pageY + b.pageY) / 2 : a.pageY,
    distance: b ? Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY) : 0,
    count: touches.length,
  };
}

export function CropEditorHost() {
  const request = useCropEditorStore((s) => s.request);
  const isDark = useIsDark();
  const ConfirmAsset = isDark ? ConfirmDark : Confirm;
  const TickAsset = isDark ? TickDark : Tick;
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [size, setSize] = useState<ImageSize | null>(null);
  const [transform, setTransform] = useState<CropTransform>(INITIAL_CROP);
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const current = useRef(INITIAL_CROP);
  const saving = useRef(false);
  const pendingDismiss = useRef<(() => void) | null>(null);
  const viewport = useRef<View>(null);
  const center = useRef({ x: 0, y: 0 });
  const gesture = useRef<
    | (ReturnType<typeof touchState> & { value: CropTransform; box: CropBox })
    | null
  >(null);
  // 335pt crop at the 375pt reference width; keep controls clear on short/landscape screens.
  const [stageHeight, setStageHeight] = useState(0);
  const frame =
    Platform.OS === "ios"
      ? width
      : Math.max(
          80,
          Math.min(
            width - 40,
            (height - insets.top - insets.bottom - 180) / VIEWPORT_RATIO,
            520
          )
        );
  const viewportHeight =
    Platform.OS === "ios"
      ? stageHeight || Math.max(80, height - insets.top - insets.bottom - 172)
      : frame * VIEWPORT_RATIO;
  const [box, setBoxState] = useState<CropBox>(() => initialCropBox(frame));
  const boxRef = useRef(box);
  const setBox = useCallback((next: CropBox) => {
    boxRef.current = next;
    setBoxState(next);
  }, []);
  const apply = useCallback(
    (next: CropTransform) => {
      if (!size) return;
      const clamped = cropGeometry(
        size,
        frame,
        next,
        boxRef.current,
        viewportHeight
      ).transform;
      current.current = clamped;
      setTransform(clamped);
    },
    [size, frame, viewportHeight]
  );
  const frameRef = useRef(frame);
  frameRef.current = frame;
  const viewportHeightRef = useRef(viewportHeight);
  viewportHeightRef.current = viewportHeight;

  useEffect(() => {
    setSize(null);
    setLoadError(false);
    setBusy(false);
    saving.current = false;
    current.current = INITIAL_CROP;
    setTransform(INITIAL_CROP);
    setBox(initialCropBox(frameRef.current));
    if (!request) return;
    let active = true;
    Image.getSize(
      request.uri,
      (w, h) => {
        if (!active) return;
        const imageSize = { width: w, height: h };
        const fw = frameRef.current;
        const vh = viewportHeightRef.current;
        // iOS uses the whole stage; enlarge without distorting the photo.
        if (Platform.OS === "ios") {
          const selection = {
            left: -fw / 2,
            right: fw / 2,
            top: -vh / 2,
            bottom: vh / 2,
          };
          const initial = cropGeometry(
            imageSize,
            fw,
            INITIAL_CROP,
            selection,
            vh
          ).transform;
          setBox(selection);
          current.current = initial;
          setTransform(initial);
        } else {
          setBox(fullImageBox(imageSize, fw, vh, 0));
        }
        setSize({ width: w, height: h });
      },
      () => {
        if (active) setLoadError(true);
      }
    );
    return () => {
      active = false;
    };
  }, [request, setBox]);

  const previousFrame = useRef(frame);
  const previousHeight = useRef(viewportHeight);
  useEffect(() => {
    const ratio = frame / previousFrame.current;
    previousFrame.current = frame;
    const heightRatio = viewportHeight / previousHeight.current;
    previousHeight.current = viewportHeight;
    if (ratio !== 1 || heightRatio !== 1) {
      const b = boxRef.current;
      setBox({
        left: b.left * ratio,
        top: b.top * heightRatio,
        right: b.right * ratio,
        bottom: b.bottom * heightRatio,
      });
    }
    if (size)
      apply({
        ...current.current,
        x: current.current.x * ratio,
        y: current.current.y * heightRatio,
      });
  }, [frame, viewportHeight, size, apply, setBox]);

  const cornerResponders = useMemo(() => {
    const make = (corner: CropCorner) => {
      let start: CropBox = boxRef.current;
      return PanResponder.create({
        onStartShouldSetPanResponder: () => Boolean(size) && !saving.current,
        onMoveShouldSetPanResponder: () => Boolean(size) && !saving.current,
        onPanResponderGrant: () => {
          start = boxRef.current;
        },
        onPanResponderMove: (_e, g) => {
          if (!size || saving.current) return;
          setBox(
            moveCropCorner(
              start,
              corner,
              g.dx,
              g.dy,
              cropLimits(size, frame, viewportHeight, current.current)
            )
          );
        },
        onPanResponderTerminationRequest: () => false,
      });
    };
    return Object.fromEntries(CORNERS.map((c) => [c, make(c)])) as Record<
      CropCorner,
      ReturnType<typeof PanResponder.create>
    >;
  }, [size, frame, viewportHeight, setBox]);

  const finish = useCallback(
    (result: EditedCrop | null) => {
      if (!request || pendingDismiss.current) return;
      pendingDismiss.current = () => request.resolve(result);
      useCropEditorStore.setState({ request: null, closing: true });
      // Android does not emit Modal.onDismiss. No animation; resolve after native removal.
      if (Platform.OS !== "ios")
        setTimeout(() => {
          const done = pendingDismiss.current;
          pendingDismiss.current = null;
          useCropEditorStore.setState({ closing: false });
          done?.();
        }, 50);
    },
    [request]
  );

  useEffect(
    () => () => {
      const pending = pendingDismiss.current;
      pendingDismiss.current = null;
      pending?.();
      const active = useCropEditorStore.getState().request;
      useCropEditorStore.setState({ request: null, closing: false });
      active?.resolve(null);
    },
    []
  );

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => Boolean(size) && !saving.current,
        onMoveShouldSetPanResponder: () => Boolean(size) && !saving.current,
        onPanResponderGrant: (e) => {
          viewport.current?.measureInWindow((x, y, w, h) => {
            center.current = { x: x + w / 2, y: y + h / 2 };
          });
          gesture.current = {
            ...touchState(e.nativeEvent.touches),
            value: current.current,
            box: boxRef.current,
          };
        },
        onPanResponderMove: (e) => {
          if (!e.nativeEvent.touches.length || saving.current) return;
          const touch = touchState(e.nativeEvent.touches);
          const start = gesture.current;
          if (!start || touch.count !== start.count) {
            gesture.current = {
              ...touch,
              value: current.current,
              box: boxRef.current,
            };
            return;
          }
          if (touch.count === 1) {
            if (size)
              setBox(
                moveCropBox(
                  start.box,
                  touch.x - start.x,
                  touch.y - start.y,
                  cropLimits(size, frame, viewportHeight, current.current)
                )
              );
            return;
          }
          const zoom = Math.min(
            6,
            Math.max(
              1,
              start.distance > 0
                ? (start.value.zoom * touch.distance) / start.distance
                : start.value.zoom
            )
          );
          const ratio = zoom / start.value.zoom;
          apply({
            ...start.value,
            zoom,
            x:
              start.value.x * ratio +
              (1 - ratio) * (start.x - center.current.x) +
              touch.x -
              start.x,
            y:
              start.value.y * ratio +
              (1 - ratio) * (start.y - center.current.y) +
              touch.y -
              start.y,
          });
        },
        onPanResponderRelease: () => {
          gesture.current = null;
        },
        onPanResponderTerminate: () => {
          gesture.current = null;
        },
        onPanResponderTerminationRequest: () => false,
      }),
    [apply, size, frame, viewportHeight, setBox]
  );

  const submit = async () => {
    if (!request || !size || saving.current) return;
    saving.current = true;
    setBusy(true);
    try {
      if (!NativeModules.BirdCrop?.exportEditedCrop)
        throw new Error("Crop editor requires the updated app build.");
      const { rect } = cropGeometry(
        size,
        frame,
        current.current,
        boxRef.current,
        viewportHeight
      );
      const image: EditedCrop = await NativeModules.BirdCrop.exportEditedCrop(
        request.uri,
        {
          ...rect,
          turns: current.current.turns,
          maxSide: request.options.maxSide ?? 1920,
          quality: request.options.quality ?? 0.92,
        }
      );
      if (!image?.path) throw new Error("No cropped image returned");
      finish(image);
    } catch (err) {
      identifyFlowError("IFLOW-010", "Crop export failed", {
        message: String((err as Error)?.message ?? err),
        code: (err as { code?: string })?.code,
      });
      Alert.alert(
        "Unable to crop photo",
        "Please try again or retake the photo."
      );
      saving.current = false;
      setBusy(false);
    }
  };
  const base = size
    ? fitScale(size, frame, viewportHeight, transform.turns)
    : 1;
  return (
    <Modal
      visible={Boolean(request)}
      animationType="none"
      presentationStyle="fullScreen"
      onRequestClose={() => {
        if (!saving.current) finish(null);
      }}
      onDismiss={() => {
        const done = pendingDismiss.current;
        pendingDismiss.current = null;
        useCropEditorStore.setState({ closing: false });
        done?.();
      }}
    >
      <View
        style={[
          styles.screen,
          { paddingTop: insets.top, paddingBottom: insets.bottom },
        ]}
      >
        <StatusBar barStyle="light-content" backgroundColor="#111111" />
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            disabled={busy}
            onPress={() => finish(null)}
            style={styles.back}
            hitSlop={8}
          >
            <View style={styles.iconSlot}>
              <Back />
            </View>
          </Pressable>
          <Text style={styles.title}>Crop or Zoom</Text>
        </View>
        <View
          style={styles.stage}
          onLayout={(event) => setStageHeight(event.nativeEvent.layout.height)}
        >
          <View
            style={{
              width: frame,
              height: viewportHeight,
              transform: [
                {
                  translateY:
                    (Platform.OS === "ios" ? 0 : isDark ? -1 : 1) *
                    Math.min(
                      isDark ? 4 : 16,
                      Math.max(
                        0,
                        (height -
                          insets.top -
                          insets.bottom -
                          172 -
                          viewportHeight) /
                          2
                      )
                    ),
                },
              ],
            }}
          >
            <View
              ref={viewport}
              style={styles.photoViewport}
              {...responder.panHandlers}
              accessible
              accessibilityRole="adjustable"
              accessibilityLabel="Photo crop area. Drag to move crop frame, drag corners to resize, pinch to zoom."
              accessibilityActions={[
                { name: "increment", label: "Zoom in" },
                { name: "decrement", label: "Zoom out" },
              ]}
              onAccessibilityAction={(event) => {
                if (!saving.current)
                  apply({
                    ...current.current,
                    zoom:
                      current.current.zoom +
                      (event.nativeEvent.actionName === "increment"
                        ? 0.25
                        : -0.25),
                  });
              }}
            >
              {size && request ? (
                <Image
                  source={{ uri: request.uri }}
                  resizeMode="contain"
                  onError={() => setLoadError(true)}
                  style={{
                    position: "absolute",
                    width: size.width * base,
                    height: size.height * base,
                    left: (frame - size.width * base) / 2,
                    top: (viewportHeight - size.height * base) / 2,
                    transform: [
                      { translateX: transform.x },
                      { translateY: transform.y },
                      { rotate: `${transform.turns * 90}deg` },
                      { scale: transform.zoom },
                    ],
                  }}
                />
              ) : null}
            </View>
            {size && !loadError ? (
              <CropOverlay
                box={box}
                frame={frame}
                viewportHeight={viewportHeight}
                responders={cornerResponders}
              />
            ) : null}
            {!size && !loadError ? (
              <ActivityIndicator
                style={StyleSheet.absoluteFill}
                color="white"
              />
            ) : null}
            {loadError ? (
              <Text style={styles.error}>
                Unable to load photo. Please retake it.
              </Text>
            ) : null}
          </View>
        </View>
        <View style={styles.toolbar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Retake photo"
            disabled={busy}
            onPress={() => finish(null)}
            style={styles.tool}
          >
            <View style={styles.toolCircle}>
              <View style={styles.iconSlot}>
                <Retake />
              </View>
            </View>
            <Text style={styles.caption}>Retake</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Confirm crop"
            accessibilityState={{ disabled: busy || !size || loadError, busy }}
            disabled={busy || !size || loadError}
            onPress={submit}
            style={styles.confirm}
          >
            {busy ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <ConfirmAsset />
                <View style={styles.tick}>
                  <TickAsset />
                </View>
              </>
            )}
          </Pressable>
          {/* Rotate is temporarily hidden; retain its slot so Retake and Confirm stay aligned. */}
          <View style={styles.tool} pointerEvents="none" />
        </View>
      </View>
    </Modal>
  );
}
/** Dimmed surround, thirds grid and the Figma corner brackets around `box`. */
function CropOverlay({
  box,
  frame,
  viewportHeight,
  responders,
}: {
  box: CropBox;
  frame: number;
  viewportHeight: number;
  responders: Record<CropCorner, ReturnType<typeof PanResponder.create>>;
}) {
  // Convert centre-relative edges to overlay coordinates.
  const left = box.left + frame / 2;
  const top = box.top + viewportHeight / 2;
  const width = box.right - box.left;
  const height = box.bottom - box.top;
  // Scale the 339pt asset so its 335pt crop square maps to `frame`.
  const k = frame / FRAME_SQUARE;
  const asset = FRAME_ASSET * k;
  const arm = FRAME_ARM * k;
  const overhang = ((FRAME_ASSET - FRAME_SQUARE) / 2) * k;
  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <View
          style={[styles.dim, { left: 0, right: 0, top: 0, height: top }]}
        />
        <View
          style={[
            styles.dim,
            { left: 0, right: 0, top: top + height, bottom: 0 },
          ]}
        />
        <View style={[styles.dim, { left: 0, width: left, top, height }]} />
        <View
          style={[styles.dim, { left: left + width, right: 0, top, height }]}
        />
        <View style={[styles.crop, { left, top, width, height }]}>
          {[1, 2].map((n) => (
            <React.Fragment key={n}>
              <View style={[styles.gridVertical, { left: (width * n) / 3 }]} />
              <View
                style={[styles.gridHorizontal, { top: (height * n) / 3 }]}
              />
            </React.Fragment>
          ))}
        </View>
        {CORNERS.map((corner) => {
          const isLeft = corner === "topLeft" || corner === "bottomLeft";
          const isTop = corner === "topLeft" || corner === "topRight";
          return (
            <View
              key={corner}
              style={{
                position: "absolute",
                overflow: "hidden",
                width: arm,
                height: arm,
                left: isLeft ? left - overhang : left + width + overhang - arm,
                top: isTop ? top - overhang : top + height + overhang - arm,
              }}
            >
              <View
                style={{
                  position: "absolute",
                  left: isLeft ? 0 : arm - asset,
                  top: isTop ? 0 : arm - asset,
                }}
              >
                <Frame width={asset} height={asset} />
              </View>
            </View>
          );
        })}
      </View>
      {CORNERS.map((corner) => {
        const isLeft = corner === "topLeft" || corner === "bottomLeft";
        const isTop = corner === "topLeft" || corner === "topRight";
        return (
          <View
            key={corner}
            accessibilityLabel={CORNER_LABELS[corner]}
            hitSlop={8}
            style={{
              position: "absolute",
              width: HANDLE,
              height: HANDLE,
              left: isLeft
                ? left - HANDLE_OUTSET
                : left + width + HANDLE_OUTSET - HANDLE,
              top: isTop
                ? top - HANDLE_OUTSET
                : top + height + HANDLE_OUTSET - HANDLE,
            }}
            {...responders[corner].panHandlers}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  dim: { position: "absolute", backgroundColor: "rgba(17,17,17,0.5)" },
  screen: { flex: 1, backgroundColor: "#111111" },
  header: {
    backgroundColor: "#111111",
    zIndex: 1,
    height: 68,
    paddingHorizontal: 20,
    justifyContent: "center",
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  iconSlot: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    position: "absolute",
    left: 64,
    right: 64,
    textAlign: "center",
    color: "#FFFFFF",
    fontFamily: FONTS.bold,
    fontSize: 18,
    lineHeight: 24,
  },
  stage: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  photoViewport: { ...StyleSheet.absoluteFillObject, overflow: "hidden" },
  crop: { position: "absolute" },
  gridVertical: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: "#B0B0B0",
    opacity: 0.6,
  },
  gridHorizontal: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "#B0B0B0",
    opacity: 0.6,
  },
  toolbar: {
    height: 104,
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  tool: { width: 50, height: 72, alignItems: "center", gap: 10 },
  toolCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  caption: {
    color: "#E7E7E7",
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 16,
  },
  confirm: {
    width: 60,
    height: 60,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  tick: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    width: 24,
    height: 24,
  },
  error: {
    color: "#FFFFFF",
    textAlign: "center",
    padding: 20,
    fontFamily: FONTS.regular,
  },
});
