import React, { useEffect } from "react";
import { RemoveFromWishlistConfirmation } from "./RemoveFromWishlistConfirmation";
import {
  useWishlistRemovalConfirmationStore,
  settleWishlistRemovalConfirmation,
} from "../services/wishlistRemovalConfirmation";
/** Shared UI for screens whose star handlers do not already own a confirmation dialog. */
export function WishlistRemovalConfirmationHost() {
  const request = useWishlistRemovalConfirmationStore((s) => s.request);
  useEffect(() => () => settleWishlistRemovalConfirmation(false), []);
  return (
    <RemoveFromWishlistConfirmation
      visible={Boolean(request)}
      onClose={() => settleWishlistRemovalConfirmation(false, request)}
      onConfirm={() => settleWishlistRemovalConfirmation(true, request)}
    />
  );
}
