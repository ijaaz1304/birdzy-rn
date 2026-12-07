import RNFS from "react-native-fs";
import { soundRecordingService } from "../../../services/audio/soundRecording.service";
import {
  canOpenSoundCrop,
  MIN_SOUND_CROP_SECONDS,
} from "../../camera/utils/soundCrop";

async function ensureLocalAudioUri(uri: string): Promise<string> {
  const trimmed = uri.trim();
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    return trimmed.startsWith("file://") ? trimmed : `file://${trimmed}`;
  }
  const pathName = trimmed.split("?")[0]?.split("/").pop() || "recording.m4a";
  const safeName = pathName.replace(/[^a-zA-Z0-9._-]/g, "_") || "recording.m4a";
  const dest = `${
    RNFS.CachesDirectoryPath
  }/library-crop-${Date.now()}-${safeName}`;
  const result = await RNFS.downloadFile({ fromUrl: trimmed, toFile: dest })
    .promise;
  if (result.statusCode != null && result.statusCode >= 400) {
    throw new Error("Could not download this recording");
  }
  return dest.startsWith("file://") ? dest : `file://${dest}`;
}

export type LibraryCropProbeResult =
  | { ok: true; localUri: string; durationSec: number }
  | { ok: false; reason: "too_short" | "probe_failed"; message: string };

/**
 * Download (if remote) and probe duration for a library clip before opening crop.
 * Second crop of an already-cropped 9s+ clip is allowed; anything under 9s is blocked.
 */
export async function probeLibraryClipForCrop(
  url: string
): Promise<LibraryCropProbeResult> {
  const trimmed = url?.trim();
  if (!trimmed) {
    return {
      ok: false,
      reason: "probe_failed",
      message: "This recording has no audio file.",
    };
  }

  try {
    const localUri = await ensureLocalAudioUri(trimmed);
    const cached = soundRecordingService.getCachedDurationSec(localUri);
    const probed =
      cached ?? (await soundRecordingService.probeDurationSec(localUri));
    const durationSec = probed ?? 0;
    if (!canOpenSoundCrop(durationSec)) {
      return {
        ok: false,
        reason: "too_short",
        message: `This recording is shorter than ${MIN_SOUND_CROP_SECONDS} seconds and cannot be cropped.`,
      };
    }
    return { ok: true, localUri, durationSec };
  } catch (error) {
    return {
      ok: false,
      reason: "probe_failed",
      message:
        error instanceof Error
          ? error.message
          : "Could not open this recording for cropping.",
    };
  }
}
