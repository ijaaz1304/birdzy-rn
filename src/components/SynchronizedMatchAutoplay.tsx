import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AccessibilityInfo, AppState } from "react-native";
import { useIsFocused } from "@react-navigation/native";

type Pause = boolean | React.RefObject<boolean>;
type Clock = {
  step: number;
  enabled: boolean;
  register: (token: object, ready?: boolean) => void;
};
const Context = createContext<Clock | null>(null);
export const useMatchAutoplay = () => useContext(Context);

/** One screen clock. Wait for every card's next decoded photo before advancing any card. */
export function SynchronizedMatchAutoplay({
  children,
  paused,
  expectedCount = 0,
}: {
  children: React.ReactNode;
  paused?: Pause;
  expectedCount?: number;
}) {
  const focused = useIsFocused();
  const [active, setActive] = useState(AppState.currentState === "active");
  const [reduceMotion, setReduceMotion] = useState(true);
  const [step, setStep] = useState(0);
  const cards = useRef(new Map<object, boolean>());
  const latest = useRef({ paused, expectedCount });
  latest.current = { paused, expectedCount };
  const register = useCallback((token: object, ready?: boolean) => {
    if (ready === undefined) cards.current.delete(token);
    else cards.current.set(token, ready);
  }, []);
  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => {
        if (mounted) setReduceMotion(value);
      })
      .catch(() => {});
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
  const enabled = focused && active && !reduceMotion;
  useEffect(() => {
    if (!enabled) return;
    const timer = setInterval(() => {
      const options = latest.current;
      const pausedNow =
        typeof options.paused === "object"
          ? options.paused.current
          : options.paused;
      if (
        pausedNow ||
        !cards.current.size ||
        cards.current.size < options.expectedCount
      )
        return;
      if ([...cards.current.values()].some((ready) => !ready)) return;
      setStep((value) => value + 1);
    }, 4000);
    return () => clearInterval(timer);
  }, [enabled]);
  const clock = useMemo(
    () => ({ step, enabled, register }),
    [step, enabled, register]
  );
  return <Context.Provider value={clock}>{children}</Context.Provider>;
}
