/** Legacy request adapter. Wishlist removal is immediate and feedback comes from caller toasts. */
import React from "react";
import { useImmediateWishlistAction } from "../hooks/useImmediateWishlistAction";
import { useToast } from "../hooks/useToast";

export interface RemoveFromWishlistConfirmationProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  birdName?: string;
  /** @deprecated Prefer birdName */
  mineralName?: string;
  /** @deprecated Prefer birdName */
  mushroomName?: string;
  isLoading?: boolean;
}

export const RemoveFromWishlistConfirmation: React.FC<
  RemoveFromWishlistConfirmationProps
> = (props) => {
  const { showToast } = useToast();
  useImmediateWishlistAction({
    ...props,
    onError: (error) =>
      showToast(
        error instanceof Error && error.message
          ? error.message
          : "Could not remove from wishlist",
        "error"
      ),
  });
  return null;
};
export default RemoveFromWishlistConfirmation;
