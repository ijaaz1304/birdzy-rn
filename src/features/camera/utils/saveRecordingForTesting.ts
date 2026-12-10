import { Platform } from "react-native";
import RNFS from "react-native-fs";
import { logSoundRecord } from "./soundRecordLog";
import { pcm16WavReport } from "./writePcmWav";

/**
 * Testing aid (Android debug builds only): copies each finished bird-sound WAV
 * (raw, uncropped, as recorded) out of the app cache so testers can retrieve it.
 *
 * - Android (`__DEV__` only): `Download/Birdzy/`, falling back to the app's
 *   external folder if the Downloads folder is not writable on that OS version.
 */
export const SAVE_RECORDINGS_FOR_TESTING = __DEV__;

function toFilePath(uri: string): string {
  return uri.startsWith("file://") ? uri.slice("file://".length) : uri;
}

function formatTimestamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
    `-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  );
}

function candidateFolders(): string[] {
  return [
    `${RNFS.DownloadDirectoryPath}/Birdzy`,
    `${RNFS.ExternalDirectoryPath}/Birdzy`,
  ];
}

/**
 * Copies a recorded WAV to a user-accessible folder on Android.
 * Resolves with the destination path, or null on non-Android, when disabled, or on failure.
 * Never throws: this must not block identification.
 */
export async function saveRecordingForTesting(
  sourceUri: string,
  stage: "raw" | "upload" = "raw"
): Promise<string | null> {
  if (!SAVE_RECORDINGS_FOR_TESTING || Platform.OS !== "android") return null;

  const source = toFilePath(sourceUri);
  const extension = sourceUri.split(".").pop()?.toLowerCase() === "wav" ? "wav" : "m4a";
  const fileName = `birdzy-${stage}-${formatTimestamp(new Date())}-${Date.now()}.${extension}`;
  let report: Record<string, unknown> | undefined;
  if (stage === "upload" && extension === "wav") {
    try {
      report = await pcm16WavReport(sourceUri);
      logSoundRecord("validated upload WAV", report);
    } catch (error) {
      logSoundRecord("WAV diagnostic report unavailable", { message: String(error) });
    }
  }

  try {
    if (!(await RNFS.exists(source))) {
      logSoundRecord("save for testing skipped — source missing", { source });
      return null;
    }
  } catch {
    return null;
  }

  for (const folder of candidateFolders()) {
    try {
      await RNFS.mkdir(folder);
      const destination = `${folder}/${fileName}`;
      await RNFS.copyFile(source, destination);
      if (report) {
        await RNFS.writeFile(`${destination}.json`, JSON.stringify(report, null, 2), "utf8");
      }
      logSoundRecord("saved recording for testing", { destination });
      return destination;
    } catch (error) {
      logSoundRecord("save for testing failed in folder", {
        folder,
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return null;
}
