import { classifySoundIdentifyError } from "../../src/features/camera/utils/classifySoundIdentifyError";

describe("classifySoundIdentifyError", () => {
  it("keeps noise-pattern failures as noise", () => {
    expect(classifySoundIdentifyError(new Error("SNR too low / ambient noise"))).toBe(
      "noise"
    );
  });

  it("keeps network and server failures retryable", () => {
    expect(classifySoundIdentifyError(new Error("Network request failed"))).toBe(
      "retryable"
    );
    expect(classifySoundIdentifyError(new Error("Upload timed out"))).toBe(
      "retryable"
    );
    expect(classifySoundIdentifyError(new Error("Server 503 unavailable"))).toBe(
      "retryable"
    );
  });

  it("defaults unknown identify failures to noBird", () => {
    expect(classifySoundIdentifyError(new Error("no species matched"))).toBe(
      "noBird"
    );
    expect(classifySoundIdentifyError(undefined)).toBe("noBird");
  });
});
