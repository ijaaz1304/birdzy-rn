import {
  normalizeWishlistToast,
  wishlistToastMessage,
} from "../src/utils/wishlistToastMessage";
it("uses the requested item label for added and removed feedback", () => {
  expect(wishlistToastMessage("added")).toBe("Bird added to Wishlist");
  expect(wishlistToastMessage("removed")).toBe("Bird removed from Wishlist");
});
it("normalizes existing wishlist success messages without changing errors or other actions", () => {
  expect(normalizeWishlistToast("Added to your wishlist", "success")).toBe(
    "Bird added to Wishlist"
  );
  expect(normalizeWishlistToast("Saved to your wishlist", "success")).toBe(
    "Bird added to Wishlist"
  );
  expect(normalizeWishlistToast("Removed from wishlist", "success")).toBe(
    "Bird removed from Wishlist"
  );
  expect(
    normalizeWishlistToast("This could not be removed from wishlist", "error")
  ).toBe("This could not be removed from wishlist");
  expect(normalizeWishlistToast("Added to collection", "success")).toBe(
    "Added to collection"
  );
});
