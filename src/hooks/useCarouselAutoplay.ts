import { useCallback, useEffect, useMemo, useRef } from "react";

type Options = {
  enabled: boolean;
  intervalMs: number;
  resetKey: string;
  onAdvance: () => void;
};

/** User interaction stops autoplay until this carousel is unmounted. */
export function useCarouselAutoplay(options: Options) {
  const latest = useRef(options);
  latest.current = options;
  const stopped = useRef(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const clear = useCallback(() => {
    if (timer.current !== null) clearInterval(timer.current);
    timer.current = null;
  }, []);
  const stop = useCallback(() => {
    stopped.current = true;
    clear();
  }, [clear]);

  useEffect(() => {
    clear();
    if (!options.enabled || stopped.current) return;
    timer.current = setInterval(() => {
      if (!stopped.current && latest.current.enabled)
        latest.current.onAdvance();
    }, options.intervalMs);
    return clear;
  }, [options.enabled, options.intervalMs, options.resetKey, clear]);

  return useMemo(
    () => ({
      touchHandlers: { onTouchStart: stop },
      scrollHandlers: { onScrollBeginDrag: stop },
      // Accessibility arrow activation may not emit native touch events.
      onManualNavigation: stop,
    }),
    [stop]
  );
}
