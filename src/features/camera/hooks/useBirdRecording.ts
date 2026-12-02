import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, type AppStateStatus } from "react-native";
import { soundIdentifyRecordingService } from "../../../services/audio/soundIdentifyRecording.service";
import {
  MAX_SOUND_RECORDING_SECONDS,
  MIN_SOUND_RECORDING_SECONDS,
  RECORDING_TIMER_INTERVAL_MS,
  meetsMinRecordingDuration,
} from "../constants/soundRecording.constants";
import { logSoundRecord } from "../utils/soundRecordLog";

export type BirdRecordingState =
  | "idle"
  | "requesting_permission"
  | "recording"
  | "paused"
  | "processing"
  | "error";

type UseBirdRecordingOptions = {
  onRecordingComplete: (
    uri: string,
    durationSec: number,
    spectrogramColumns: number[][]
  ) => void;
  onPermissionDenied?: () => void;
  onError?: (message: string) => void;
};

export function useBirdRecording({
  onRecordingComplete,
  onPermissionDenied,
  onError,
}: UseBirdRecordingOptions) {
  const [state, setState] = useState<BirdRecordingState>("idle");
  const [busy, setBusy] = useState(false);
  const [usesFallbackRecorder, setUsesFallbackRecorder] = useState(false);

  const maxDurationTimerRef = useRef<ReturnType<typeof setInterval> | null>(
    null
  );
  const stoppingRef = useRef(false);
  const startingRef = useRef(false);
  const sessionVersionRef = useRef(0);
  const stopAndFinalizeRef = useRef<() => Promise<void>>(async () => {});
  const stateRef = useRef<BirdRecordingState>("idle");

  useEffect(() => {
    stateRef.current = state;
    logSoundRecord("hook state", { state });
  }, [state]);

  const clearMaxDurationTimer = useCallback(() => {
    if (maxDurationTimerRef.current) {
      clearInterval(maxDurationTimerRef.current);
      maxDurationTimerRef.current = null;
    }
  }, []);

  const cleanupRecording = useCallback(async () => {
    clearMaxDurationTimer();
    stoppingRef.current = false;
    if (!soundIdentifyRecordingService.isSessionActive()) {
      setUsesFallbackRecorder(false);
      return;
    }
    try {
      await soundIdentifyRecordingService.stopRecording();
    } catch {
      // best-effort release
    }
    setUsesFallbackRecorder(false);
  }, [clearMaxDurationTimer]);

  useEffect(() => {
    return () => {
      sessionVersionRef.current += 1;
      void cleanupRecording();
    };
  }, [cleanupRecording]);

  useEffect(() => {
    const onAppStateChange = (nextState: AppStateStatus) => {
      if (nextState !== "active") {
        const current = stateRef.current;
        if (
          current === "recording" ||
          current === "paused" ||
          current === "requesting_permission" ||
          current === "processing"
        ) {
          logSoundRecord("app background — cancel recording session", {
            appState: nextState,
            state: current,
          });
          // Invalidate in-flight start/finalize so late promises cannot enter recording.
          sessionVersionRef.current += 1;
          startingRef.current = false;
          stoppingRef.current = false;
          void cleanupRecording();
          setBusy(false);
          setState("idle");
        }
      }
    };
    const subscription = AppState.addEventListener("change", onAppStateChange);
    return () => subscription.remove();
  }, [cleanupRecording]);

  const startMaxDurationTimer = useCallback(() => {
    clearMaxDurationTimer();
    maxDurationTimerRef.current = setInterval(() => {
      const elapsed = Math.floor(
        soundIdentifyRecordingService.elapsedRecordingSeconds()
      );
      if (elapsed >= MAX_SOUND_RECORDING_SECONDS) {
        void stopAndFinalizeRef.current();
      }
    }, RECORDING_TIMER_INTERVAL_MS);
  }, [clearMaxDurationTimer]);

  useEffect(() => {
    if (!soundIdentifyRecordingService.isSessionActive()) return;
    logSoundRecord("hook resync — active service session");
    setUsesFallbackRecorder(
      soundIdentifyRecordingService.isFallbackRecorderActive()
    );
    if (soundIdentifyRecordingService.isPaused()) {
      setState("paused");
      return;
    }
    setState("recording");
  }, []);

  const stopAndFinalize = useCallback(async () => {
    if (stoppingRef.current) return;
    const currentElapsed = Math.floor(
      soundIdentifyRecordingService.elapsedRecordingSeconds()
    );
    if (!meetsMinRecordingDuration(currentElapsed)) {
      logSoundRecord("stop blocked — below minimum", {
        elapsedSec: currentElapsed,
      });
      return;
    }

    const version = sessionVersionRef.current;
    logSoundRecord("stopAndFinalize", { elapsedSec: currentElapsed });
    stoppingRef.current = true;
    clearMaxDurationTimer();
    setState("processing");
    setBusy(true);

    try {
      const duration = Math.round(
        soundIdentifyRecordingService.elapsedRecordingSeconds()
      );
      const spectrogramColumns =
        soundIdentifyRecordingService.getSpectrogramColumns();
      await soundIdentifyRecordingService.stopNativeCapture();
      await new Promise<void>((resolve) => {
        setImmediate(resolve);
      });
      const uri = await soundIdentifyRecordingService.finalizeRecordingFile();
      if (version !== sessionVersionRef.current) return;
      onRecordingComplete(
        uri,
        Math.min(
          MAX_SOUND_RECORDING_SECONDS,
          Math.max(MIN_SOUND_RECORDING_SECONDS, duration)
        ),
        spectrogramColumns
      );
    } catch (error) {
      if (version !== sessionVersionRef.current) return;
      stoppingRef.current = false;
      setState("error");
      const message =
        error instanceof Error ? error.message : "Could not save recording.";
      onError?.(message);
    } finally {
      if (version === sessionVersionRef.current) {
        setBusy(false);
        setUsesFallbackRecorder(false);
      }
    }
  }, [clearMaxDurationTimer, onError, onRecordingComplete]);

  stopAndFinalizeRef.current = stopAndFinalize;

  useEffect(() => {
    if (state !== "recording") {
      clearMaxDurationTimer();
      return undefined;
    }
    startMaxDurationTimer();
    return () => clearMaxDurationTimer();
  }, [clearMaxDurationTimer, startMaxDurationTimer, state]);

  const beginRecording = useCallback(async () => {
    if (startingRef.current || soundIdentifyRecordingService.isSessionActive())
      return;
    startingRef.current = true;
    const version = ++sessionVersionRef.current;
    stoppingRef.current = false;
    setState("requesting_permission");
    setBusy(true);

    try {
      await soundIdentifyRecordingService.startRecording();
      if (version !== sessionVersionRef.current) {
        await soundIdentifyRecordingService
          .stopRecording()
          .catch(() => undefined);
        return;
      }
      setUsesFallbackRecorder(
        soundIdentifyRecordingService.isFallbackRecorderActive()
      );
      setState("recording");
    } catch (error) {
      if (version !== sessionVersionRef.current) return;
      await soundIdentifyRecordingService
        .stopRecording()
        .catch(() => undefined);
      const message =
        error instanceof Error ? error.message : "Could not start recording.";
      if (/permission/i.test(message)) {
        setState("idle");
        onPermissionDenied?.();
      } else {
        setState("error");
        onError?.(message);
      }
    } finally {
      startingRef.current = false;
      if (version === sessionVersionRef.current) setBusy(false);
    }
  }, [onError, onPermissionDenied]);

  const pauseRecording = useCallback(async () => {
    if (state !== "recording" || busy) return;
    try {
      await soundIdentifyRecordingService.pauseRecording();
      clearMaxDurationTimer();
      setState("paused");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not pause recording.";
      onError?.(message);
      void stopAndFinalize();
    }
  }, [busy, clearMaxDurationTimer, onError, state, stopAndFinalize]);

  const resumeRecording = useCallback(async () => {
    if (state !== "paused" || busy) return;
    try {
      await soundIdentifyRecordingService.resumeRecording();
      setState("recording");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not resume recording.";
      onError?.(message);
      void stopAndFinalize();
    }
  }, [busy, onError, state, stopAndFinalize]);

  const cancelRecording = useCallback(async () => {
    sessionVersionRef.current += 1;
    setBusy(false);
    clearMaxDurationTimer();
    stoppingRef.current = false;
    setState("idle");
    setUsesFallbackRecorder(false);
    await cleanupRecording();
  }, [cleanupRecording, clearMaxDurationTimer]);

  const spectrogramActive =
    state === "recording" ||
    state === "paused" ||
    (state !== "processing" && soundIdentifyRecordingService.isSessionActive());

  return {
    state,
    busy,
    spectrogramActive,
    usesFallbackRecorder,
    minRecordingSeconds: MIN_SOUND_RECORDING_SECONDS,
    maxRecordingSeconds: MAX_SOUND_RECORDING_SECONDS,
    beginRecording,
    pauseRecording,
    resumeRecording,
    stopAndFinalize,
    cancelRecording,
    isRecording: state === "recording",
    isPaused: state === "paused",
  };
}
