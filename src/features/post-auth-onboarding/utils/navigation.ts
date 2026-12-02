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
  usePostAuthOnboardingStore.getState().beginPostAuthOnboarding();

  // Prefer the container ref so AuthStack / Onboarding both reach the root route.
  const rootRef = NavigationService.getNavigationRef();
  if (rootRef?.isReady()) {
    NavigationService.reset(POST_AUTH_ONBOARDING_ROUTE);
    return;
  }

  const action = CommonActions.reset({
    index: 0,
    routes: [{ name: POST_AUTH_ONBOARDING_ROUTE }],
  });

  if (navigation) {
    getRootNavigation(navigation).dispatch(action);
    return;
  }

  NavigationService.reset(POST_AUTH_ONBOARDING_ROUTE);
}
