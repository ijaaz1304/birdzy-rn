import { WishlistRemovalDialog } from "./WishlistRemovalDialog";
import React, { useRef, useState } from "react";
import { useImmediateWishlistAction } from "../hooks/useImmediateWishlistAction";
import { useToast } from "../hooks/useToast";
export interface RemoveFromWishlistConfirmationProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  mineralName?: string;
  mushroomName?: string;
  birdName?: string;
  isLoading?: boolean;
  /** Only the Top 5 screen opts out. All other callers require an explicit Remove tap. */
  confirmationRequired?: boolean;
}
export const RemoveFromWishlistConfirmation: React.FC<
  RemoveFromWishlistConfirmationProps
> = (props) => {
  const { showToast } = useToast();
  const {
    visible,
    confirmationRequired = true,
    isLoading = false,
    onClose,
    onConfirm,
  } = props;
  const inFlight = useRef(false);
  const [busy, setBusy] = useState(false);
  const onError = (error: unknown) =>
    showToast(
      error instanceof Error && error.message
        ? error.message
        : "Could not remove from wishlist",
      "error"
    );
  useImmediateWishlistAction({
    visible: visible && !confirmationRequired,
    isLoading,
    onClose,
    onConfirm,
    onError,
  });
  const confirm = async () => {
    if (!visible || inFlight.current || isLoading) return;
    inFlight.current = true;
    setBusy(true);
    try {
      await onConfirm();
    } catch (error) {
      onError(error);
    } finally {
      inFlight.current = false;
      setBusy(false);
      onClose();
    }
  };
  if (!visible || !confirmationRequired) return null;
  return (
    <WishlistRemovalDialog
      {...props}
      isLoading={busy || isLoading}
      onConfirm={confirm}
      onClose={() => {
        if (!inFlight.current) onClose();
      }}
    />
  );
};
export default RemoveFromWishlistConfirmation;
