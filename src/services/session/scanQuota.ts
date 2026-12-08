import { getRemoteConfig } from "../remoteConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuthStore } from "../../features/auth/auth.store";
import {
  selectIsPremium,
  useSubscriptionStore,
} from "../../features/subscription/subscription.store";
import {
  createScanAllowance,
  newScanAttemptId,
  type ScanAttempt,
  type ScanOutcome,
} from "./scanAllowance";

const identityOptions = {
  getIdentity: () => {
    const state = useAuthStore.getState();
    const user = state.user as {
      id?: string;
      _id?: string;
      isGuest?: boolean;
    } | null;
    return {
      accountId: user?.id || user?._id,
      // Guest sessions may receive a new server ID after signing out. Keep one local guest allowance.
      guestId:
        state.guestId ||
        user?.isGuest ||
        (state as { isGuest?: boolean }).isGuest
          ? "device"
          : null,
      isGuest:
        !!state.guestId ||
        !!user?.isGuest ||
        !!(state as { isGuest?: boolean }).isGuest ||
        !state.isAuthenticated,
    };
  },
};

export const scanQuota = createScanAllowance({
  ...identityOptions,
  getLimit: () => getRemoteConfig().freeUserDailyPhotoScanLimit,
  readLegacyUsage: async () => {
    const [legacy, photo] = await Promise.all([
      AsyncStorage.getItem("identificationUsageCount"),
      AsyncStorage.getItem("photoIdentificationUsageCount"),
    ]);
    const count = (value: string | null) => Math.max(0, Number(value) || 0);
    // Legacy count mirrors photo usage; never charge it twice.
    return Math.max(count(legacy), count(photo));
  },
  chargeSuccessfulScans: true,
});
export const soundScanQuota = createScanAllowance({
  ...identityOptions,
  namespace: "sound",
  getLimit: () => getRemoteConfig().freeUserDailySoundScanLimit,
  readLegacyUsage: async () =>
    Math.max(
      0,
      Number(await AsyncStorage.getItem("soundIdentificationUsageCount")) || 0
    ),
});
export const stepScanQuota = createScanAllowance({
  ...identityOptions,
  namespace: "step",
  getLimit: () => getRemoteConfig().freeUserStepByStepLimit,
  readLegacyUsage: async () => 0,
});
export const beginSoundScanAttempt = (id = newScanAttemptId()) =>
  soundScanQuota.begin(id, () =>
    selectIsPremium(useSubscriptionStore.getState())
  );
export const completeSoundScanAttempt = (
  attempt: ScanAttempt,
  outcome: ScanOutcome
) =>
  soundScanQuota.complete(attempt, outcome, () =>
    selectIsPremium(useSubscriptionStore.getState())
  );
export const cancelSoundScanAttempt = (attempt: ScanAttempt) =>
  soundScanQuota.cancel(attempt);
export const beginFreeScanAttempt = (id = newScanAttemptId()) =>
  scanQuota.begin(id, () => selectIsPremium(useSubscriptionStore.getState()));
export const completeFreeScanAttempt = async (
  attempt: ScanAttempt,
  outcome: ScanOutcome
) => {
  const result = await scanQuota.complete(attempt, outcome, () =>
    selectIsPremium(useSubscriptionStore.getState())
  );
  if (selectIsPremium(useSubscriptionStore.getState()))
    return { ...result, remaining: 30 };
  return scanQuota.currentScope() === attempt.identity
    ? result
    : scanQuota.get();
};
export const cancelFreeScanAttempt = (attempt: ScanAttempt) =>
  scanQuota.cancel(attempt);
export function subscribeToScanQuotaChanges(listener: () => void): () => void {
  const unsubscribeLedger = scanQuota.subscribe(listener);
  const unsubscribeAuth = useAuthStore.subscribe(listener);
  return () => {
    unsubscribeLedger();
    unsubscribeAuth();
  };
}

/** Idempotent completion for any attempt that displays the cannot-identify popup. */
export const recordUnsuccessfulScan = (
  id: string,
  identity = scanQuota.currentScope()
) =>
  scanQuota.recordFailure(
    id,
    () => selectIsPremium(useSubscriptionStore.getState()),
    identity
  );
