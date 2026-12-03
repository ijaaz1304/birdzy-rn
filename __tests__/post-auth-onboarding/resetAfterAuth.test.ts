import { CommonActions } from "@react-navigation/native";
import { usePostAuthOnboardingStore } from "../../src/features/post-auth-onboarding/post-auth-onboarding.store";
import { resetToPostAuthOnboarding } from "../../src/features/post-auth-onboarding/utils/navigation";
import { NavigationService } from "../../src/utils/navigation";

describe("resetToPostAuthOnboarding", () => {
  const resetSpy = jest.spyOn(NavigationService, "reset");
  const getRefSpy = jest.spyOn(NavigationService, "getNavigationRef");

  beforeEach(() => {
    resetSpy.mockReset();
    getRefSpy.mockReset();
    getRefSpy.mockReturnValue({ isReady: () => true } as any);
    usePostAuthOnboardingStore.setState({
      hasEnteredPostAuthOnboarding: false,
      hasCompletedPostAuthOnboarding: false,
      currentSlide: 0,
      _hasHydrated: true,
    });
  });

  afterAll(() => {
    resetSpy.mockRestore();
    getRefSpy.mockRestore();
  });

  it("starts post-auth onboarding for first-time users", () => {
    resetToPostAuthOnboarding();
    expect(
      usePostAuthOnboardingStore.getState().hasEnteredPostAuthOnboarding
    ).toBe(true);
    expect(
      usePostAuthOnboardingStore.getState().hasCompletedPostAuthOnboarding
    ).toBe(false);
    expect(resetSpy).toHaveBeenCalledWith("PostAuthOnboarding");
  });

  it("skips slides for returning users who already completed post-auth", () => {
    usePostAuthOnboardingStore.setState({
      hasEnteredPostAuthOnboarding: true,
      hasCompletedPostAuthOnboarding: true,
    });
    resetToPostAuthOnboarding();
    expect(resetSpy).toHaveBeenCalledWith("MainTabs");
    expect(
      usePostAuthOnboardingStore.getState().hasCompletedPostAuthOnboarding
    ).toBe(true);
  });

  it("falls back to CommonActions.reset when the root ref is not ready", () => {
    getRefSpy.mockReturnValue({ isReady: () => false } as any);
    const dispatch = jest.fn();
    const navigation = {
      dispatch,
      getParent: () => undefined,
    } as any;

    resetToPostAuthOnboarding(navigation);

    expect(dispatch).toHaveBeenCalledWith(
      CommonActions.reset({
        index: 0,
        routes: [{ name: "PostAuthOnboarding" }],
      })
    );
  });
});
