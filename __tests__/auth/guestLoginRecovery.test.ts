import { ApiException } from "../../src/services/api/errors";
import { isUnknownGuestIdError } from "../../src/features/auth/utils/guestLoginRecovery";

describe("isUnknownGuestIdError", () => {
  it("matches backend Guest Not Found responses", () => {
    expect(
      isUnknownGuestIdError(
        new ApiException("Guest Not Found", 500, undefined, {
          error: true,
          reason: "Guest Not Found",
        })
      )
    ).toBe(true);
  });

  it("ignores unrelated guest login failures", () => {
    expect(
      isUnknownGuestIdError(new ApiException("Request timeout. Please try again.", 408))
    ).toBe(false);
    expect(isUnknownGuestIdError(new Error("Network error"))).toBe(false);
  });
});
