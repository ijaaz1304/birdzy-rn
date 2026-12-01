/** Compatibility alias: wishlist changes no longer present a confirmation popup. */
import React from "react";
import { RemoveFromWishlistConfirmation } from "../../components/RemoveFromWishlistConfirmation";

export interface RemoveFromWishlistModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  plantName?: string;
}

export const RemoveFromWishlistModal: React.FC<
  RemoveFromWishlistModalProps
> = ({ plantName, ...props }) => (
  <RemoveFromWishlistConfirmation {...props} mineralName={plantName} />
);
