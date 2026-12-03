/**
 * Guest login timeout must not leave a late success authenticated after invalidate.
 */

jest.mock("../../src/features/auth/services/auth.service", () => ({
  authService: {
    guestLogin: jest.fn(),
  },
}));

jest.mock("../../src/services/analytics/analytics.service", () => ({
  analyticsService: { logEvent: jest.fn() },
}));

jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock")
);

import { authService } from "../../src/features/auth/services/auth.service";
import { useAuthStore } from "../../src/features/auth/auth.store";

describe("guestLogin epoch invalidation", () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      token: null,
      guestId: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      _guestLoginEpoch: 0,
      _hasHydrated: true,
    });
    jest.mocked(authService.guestLogin).mockReset();
  });

  it("ignores a late guestLogin success after invalidateInFlightGuestLogin", async () => {
    let resolveLogin: (value: any) => void = () => undefined;
    jest.mocked(authService.guestLogin).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveLogin = resolve;
        })
    );

    const pending = useAuthStore.getState().guestLogin();
    useAuthStore.getState().invalidateInFlightGuestLogin();

    resolveLogin({
      user: { id: "g1", isGuest: true, name: "Guest" },
      token: "late-token",
      guestId: "g1",
      isFirstTime: true,
      isSubscribed: false,
    });

    await expect(pending).rejects.toThrow(/GUEST_LOGIN_CANCELLED|Guest/);

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.token).toBeNull();
    expect(state.isLoading).toBe(false);
  });
});
