# Birdzy wishlist toast feedback

Implemented on the Top 5 branch, 1 December 2026.

## User behavior

Wishlist actions no longer require a confirmation popup. Tapping the wishlist action starts the existing add/remove operation and displays concise toast feedback:

- `Bird added to Wishlist`
- `Bird removed from Wishlist`

The item label is the app category, not a species name. Unrelated notifications and error text are preserved. Existing account checks, collection limits and ordinary collection-deletion confirmations remain in place. Source Figma files are unchanged.

## Implementation

Existing RemoveFromWishlistConfirmation and RemoveFromWishlistModal exports now act as compatibility adapters and render no UI. useImmediateWishlistAction runs each explicit request once, invokes its captured handler before clearing selection, and does not repeat it on ordinary rerenders. Existing callers still own API/state reconciliation and success/error toasts. Unhandled synchronous/asynchronous action failures have a fallback error toast. The shared toast provider normalizes existing wishlist success copy, including nested toast providers.

`src/utils/wishlistToastMessage.ts` defines the copy and normalizes existing success messages. Failure messages are never transformed into success notifications. Re-adding a removed item remains available through the existing wishlist action.

## Validation and acceptance

Focused Jest: 5 suites / 21 tests passed, including immediate removal, no popup, requested copy, duplicate submission or repeat-render protection, and failure feedback; app-specific existing wishlist reconciliation tests were included where available. Syntax checks parsed the local changed JS/TS files. These checks use mocked APIs, not a live backend. Full native builds and iOS/Android visual acceptance were not run.

Open QA: in Light and Dark, add/remove from details, Catalogue/search, Wishlist/collection lists, Top 5 and Explore where available. Confirm the action happens on the first tap, no wishlist confirmation popup appears, the exact category toast is visible above any native sheet/map, failures preserve the expected star/row state, rapid taps do not submit duplicates, and existing collection limits and Undo (where present) still behave correctly. QA/release owner remains unassigned.

Commit and push authorized on 1 December 2026, together with the carousel/crop changes.
