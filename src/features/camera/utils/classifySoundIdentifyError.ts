export type SoundIdentifyErrorKind = "noBird" | "noise" | "retryable";

function errorMessage(error?: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "string") return error;
  if (error && typeof error === "object") {
    const record = error as { message?: unknown; status?: unknown; code?: unknown };
    const parts = [record.message, record.status, record.code]
      .filter((part) => part != null && String(part).length > 0)
      .map(String);
    if (parts.length) return parts.join(" ");
  }
  return "";
}

/**
 * Separates genuine no-bird/noise outcomes from upload, network and server failures
 * so the UI can keep the recording and offer retry instead of forcing a new take.
 */
export function classifySoundIdentifyError(
  error?: unknown
): SoundIdentifyErrorKind {
  const message = errorMessage(error);
  if (/noise|ambient|signal|snr|too loud/i.test(message)) {
    return "noise";
  }
  if (
    /network|offline|timeout|timed out|econn|enotfound|etimedout|eai_again|abort|upload|server|gateway|unavailable|failed to fetch|network request failed|\b5\d\d\b|\b502\b|\b503\b|\b504\b/i.test(
      message
    )
  ) {
    return "retryable";
  }
  return "noBird";
}
