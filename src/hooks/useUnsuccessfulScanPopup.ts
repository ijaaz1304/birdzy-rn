import {
  selectIsPremium,
  useSubscriptionStore,
} from "../features/subscription/subscription.store";
import { useEffect, useRef } from "react";
import {
  recordUnsuccessfulScan,
  scanQuota,
  soundScanQuota,
  stepScanQuota,
} from "../services/session/scanQuota";

/** The visible failure popup defines an unsuccessful scan, irrespective of API error type. */
export function useUnsuccessfulScanPopup(
  visible: boolean,
  attemptId: string,
  onRemaining?: (remaining: number) => void,
  mode: "photo" | "sound" | "stepByStep" = "photo"
): void {
  const owner = useRef({ attemptId, identity: scanQuota.currentScope() });
  if (owner.current.attemptId !== attemptId) {
    owner.current = { attemptId, identity: scanQuota.currentScope() };
  }
  const identity = owner.current.identity;
  useEffect(() => {
    if (!visible) return;
    let active = true;
    const quota =
      mode === "sound"
        ? soundScanQuota
        : mode === "stepByStep"
        ? stepScanQuota
        : null;
    const result = quota
      ? quota.recordFailure(
          attemptId,
          () => selectIsPremium(useSubscriptionStore.getState()),
          identity
        )
      : recordUnsuccessfulScan(attemptId, identity);
    result
      .then((allowance) => {
        if (active) onRemaining?.(allowance.remaining);
      })
      .catch((error) => {
        console.warn("[ScanQuota] Failed to persist unsuccessful scan", error);
      });
    return () => {
      active = false;
    };
  }, [visible, attemptId, identity, onRemaining, mode]);
}
