import { create } from "zustand";
type Request = { resolve: (confirmed: boolean) => void };
export const useWishlistRemovalConfirmationStore = create<{
  request: Request | null;
}>(() => ({ request: null }));
/** UI-only gate. Call before changing the star, sending an API request, or showing success. */
export function requestWishlistRemovalConfirmation(): Promise<boolean> {
  if (useWishlistRemovalConfirmationStore.getState().request)
    return Promise.resolve(false);
  return new Promise((resolve) =>
    useWishlistRemovalConfirmationStore.setState({ request: { resolve } })
  );
}
export function settleWishlistRemovalConfirmation(
  confirmed: boolean,
  expected?: Request | null
) {
  const request = useWishlistRemovalConfirmationStore.getState().request;
  if (expected !== undefined && request !== expected) return;
  useWishlistRemovalConfirmationStore.setState({ request: null });
  request?.resolve(confirmed);
}
