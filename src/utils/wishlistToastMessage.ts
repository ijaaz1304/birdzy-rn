/** Consistent non-blocking wishlist feedback; other messages and errors remain unchanged. */
export function wishlistToastMessage(action: "added" | "removed"): string {
  return `Bird ${action} ${action === "added" ? "to" : "from"} Wishlist`;
}

export function normalizeWishlistToast(message: string, type: string): string {
  if (type !== "success" || !/\bwishlist\b/i.test(message)) return message;
  if (/\bremoved\b/i.test(message)) return wishlistToastMessage("removed");
  if (/\b(?:added|saved)\b/i.test(message))
    return wishlistToastMessage("added");
  return message;
}
