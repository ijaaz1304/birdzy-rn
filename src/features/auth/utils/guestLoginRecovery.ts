import { getApiErrorReason } from "../../../services/api/errors";

/**
 * Backend returns 500 `{ error: true, reason: "Guest Not Found" }` for unknown
 * guestIds. A persisted stale id would otherwise block Continue as guest forever.
 */
export function isUnknownGuestIdError(error: unknown): boolean {
  const reason = getApiErrorReason(error);
  return /guest\s*not\s*found/i.test(reason);
}
