import { useCallback, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SCREEN_STORAGE_KEYS } from "../../constants/storageConstants";

/** A one-time tip requested explicitly by Add Another Photo after the first image. */
export function useCloserPhotoPrompt(
  active: boolean,
  freeScanVisible: boolean
) {
  const [visible, setVisible] = useState(false);
  const [requested, setRequested] = useState(false);
  const shown = useRef(false);
  useEffect(() => {
    if (!active) {
      setVisible(false);
      setRequested(false);
      return;
    }
    if (freeScanVisible) {
      setVisible(false);
      return;
    }
    if (!requested || shown.current) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      void (async () => {
        try {
          const closerSeen = await AsyncStorage.getItem(
            SCREEN_STORAGE_KEYS.HAS_SEEN_CLOSER_PHOTO
          );
          if (!cancelled && closerSeen !== "true") setVisible(true);
        } catch {
          /* Leave unseen; retry on a later eligible visit. */
        }
      })();
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [active, freeScanVisible, requested]);
  const request = useCallback(() => {
    if (!shown.current) setRequested(true);
  }, []);
  const onShow = useCallback(() => {
    shown.current = true;
    void AsyncStorage.setItem(
      SCREEN_STORAGE_KEYS.HAS_SEEN_CLOSER_PHOTO,
      "true"
    ).catch(() => {});
  }, []);
  const onClose = useCallback(() => {
    shown.current = true;
    setVisible(false);
    setRequested(false);
  }, []);
  return {
    visible: visible && active && !freeScanVisible,
    request,
    onShow,
    onClose,
  };
}
