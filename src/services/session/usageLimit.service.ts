import { getRemoteConfig } from "../remoteConfig";
/** Separate lifetime allowances; legacy daily names are retained for callers. */
import {
  selectIsPremium,
  useSubscriptionStore,
} from "../../features/subscription/subscription.store";
import {
  scanQuota,
  soundScanQuota,
  beginSoundScanAttempt,
  completeSoundScanAttempt,
  beginFreeScanAttempt,
  completeFreeScanAttempt,
} from "./scanQuota";

export const FREE_PLAN_IDENTIFICATION_LIMIT = 30;
// Compatibility names for existing camera consumers. These are no longer daily buckets.
export const FREE_PLAN_PHOTO_DAILY_LIMIT = FREE_PLAN_IDENTIFICATION_LIMIT;
export const FREE_PLAN_SOUND_DAILY_LIMIT = 10;
export const FREE_PLAN_IDENTIFICATION_DAILY_LIMIT =
  FREE_PLAN_IDENTIFICATION_LIMIT;
export type IdentificationMode = "photo" | "sound";
export interface IdentificationUsageToday {
  count: number;
  isToday: boolean;
}
export const getFreePlanPhotoDailyLimit = () =>
  getRemoteConfig().freeUserDailyPhotoScanLimit;
export const getFreePlanSoundDailyLimit = () =>
  getRemoteConfig().freeUserDailySoundScanLimit;
export const getFreePlanIdentificationDailyLimit = getFreePlanPhotoDailyLimit;
export const getIdentificationUsageToday =
  async (): Promise<IdentificationUsageToday> => ({
    count: (await scanQuota.get()).used,
    isToday: true,
  });
export const getPhotoIdentificationUsageToday = getIdentificationUsageToday;
export const getSoundIdentificationUsageToday =
  async (): Promise<IdentificationUsageToday> => ({
    count: (await soundScanQuota.get()).used,
    isToday: true,
  });
export const incrementIdentificationUsage = async (): Promise<void> => {
  const start = await beginFreeScanAttempt();
  if (start.status === "ready")
    await completeFreeScanAttempt(start.attempt, "success");
};
export const incrementPhotoIdentificationUsage = incrementIdentificationUsage;
export const incrementSoundIdentificationUsage = async (): Promise<void> => {
  const start = await beginSoundScanAttempt();
  if (start.status === "ready")
    await completeSoundScanAttempt(start.attempt, "success");
};
export const canIdentify = async (): Promise<boolean> =>
  selectIsPremium(useSubscriptionStore.getState()) ||
  (await scanQuota.get()).remaining > 0;
export const canIdentifyByMode = async (mode: IdentificationMode) =>
  selectIsPremium(useSubscriptionStore.getState()) ||
  (await (mode === "sound" ? soundScanQuota : scanQuota).get()).remaining > 0;
export const canIdentifyPhoto = canIdentify;
export const canIdentifySound = () => canIdentifyByMode("sound");
export const getIdentificationLimitDisplay = async () => {
  const { used, remaining } = await scanQuota.get();
  return {
    dailyLimit: getFreePlanPhotoDailyLimit(),
    usedToday: used,
    remaining,
  };
};
