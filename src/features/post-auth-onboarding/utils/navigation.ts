import { CommonActions } from "@react-navigation/native";
import type { NavigationProp, ParamListBase } from "@react-navigation/native";
import { NavigationService } from "../../../utils/navigation";
import { usePostAuthOnboardingStore } from "../post-auth-onboarding.store";

export const POST_AUTH_ONBOARDING_ROUTE = "PostAuthOnboarding";

function getRootNavigation(
  navigation: NavigationProp<ParamListBase>
): NavigationProp<ParamListBase> {
  let current: NavigationProp<ParamListBase> = navigation;
  let parent = current.getParent?.() as NavigationProp<ParamListBase> | undefined;
  while (parent) {
    current = parent;
    parent = current.getParent?.() as NavigationProp<ParamListBase> | undefined;
  }
  return current;
}

export function resetToPostAuthOnboarding(
  navigation?: NavigationProp<ParamListBase>
): void {
  const postAuth = usePostAuthOnboardingStore.getState();
  // Returning users who already finished slides go straight to the app.
  const destination = postAuth.hasCompletedPostAuthOnboarding
    ? "MainTabs"
    : POST_AUTH_ONBOARDING_ROUTE;

  if (destination === POST_AUTH_ONBOARDING_ROUTE) {
    postAuth.beginPostAuthOnboarding();
  }

  // Prefer the container ref so AuthStack / Onboarding both reach the root route.
  const rootRef = NavigationService.getNavigationRef();
  if (rootRef?.isReady()) {
    NavigationService.reset(destination);
    return;
  }

  const action = CommonActions.reset({
    index: 0,
    routes: [{ name: destination }],
  });

  if (navigation) {
    getRootNavigation(navigation).dispatch(action);
    return;
  }

  NavigationService.reset(destination);
}
