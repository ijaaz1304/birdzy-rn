# Birdzy wishlist toast feedback

Implemented on the Top 5 branch, 1 December 2026.

## User behavior

Top 5 Matches adds/removes immediately with toast feedback. On every other screen, tapping a filled Wishlist star opens the removal confirmation popup before changing state or sending the removal request. Cancel, Close and Android Back leave the item saved. Confirm runs once, closes the popup and retains existing success/error feedback. Adding stays immediate. Details pages reached from Top 5 still require confirmation because they are outside the Top 5 screen. Success copy remains:

- `Bird added to Wishlist`
- `Bird removed from Wishlist`

The item label is the app category, not a species name. Unrelated notifications and error text are preserved. Existing account checks, collection limits and ordinary collection-deletion confirmations remain in place. Source Figma files are unchanged.

## Implementation

Shared RemoveFromWishlistConfirmation defaults to confirmationRequired=true and reuses the app’s existing dialog layout; explicit false is reserved for Top 5. WishlistRemovalConfirmationHost and the UI-only wishlistRemovalConfirmation service cover direct star handlers that did not previously own a dialog. They resolve confirmation/cancellation without changing API or data-layer semantics; duplicate pending prompts are rejected and stale callbacks cannot dismiss a newer prompt.

`src/utils/wishlistToastMessage.ts` defines the copy and normalizes existing success messages. Failure messages are never transformed into success notifications. Re-adding a removed item remains available through the existing wishlist action.

## Validation and acceptance

Focused Jest: 5 suites / 21 tests passed, including immediate removal, no popup, requested copy, duplicate submission or repeat-render protection, and failure feedback; app-specific existing wishlist reconciliation tests were included where available. Syntax checks parsed the local changed JS/TS files. These checks use mocked APIs, not a live backend. Full native builds and iOS/Android visual acceptance were not run.

Open QA (updated 3 December): in Light and Dark, verify immediate add/remove only on Top 5. Elsewhere verify confirmation before removal, Cancel leaves the star saved and Confirm closes the popup. Confirm the exact category toast is visible above any native sheet/map, failures preserve the expected star/row state, rapid taps do not submit duplicates, and existing collection limits and Undo (where present) still behave correctly. QA/release owner remains unassigned.

Commit and push authorized on 1 December 2026, together with the carousel/crop changes.

## 3 December 2026 — Confirmation is scoped by screen

Birdzy changes remain on main. Catalogue, Search, Wishlist and Bird Details recover their existing popups; Explore confirms through the shared host and rechecks account ownership afterward. Photo Top 5 explicitly opts out; sound/wizard Possible Matches require confirmation. Existing unrelated local auth/navigation work is preserved.

Focused Jest: 6 suites / 34 tests passed for confirmation/Cancel, duplicate and failed requests, closing, stale-callback handling, toast copy and the applicable Top 5/explore/match-hook regressions. Targeted ESLint: no errors / 23 warnings in the checked files. Changed TS/TSX syntax and confirmation relative-import checks passed. Native builds, live API calls and iOS/Android visual acceptance were not run. Device acceptance owner remains unassigned. This corrects the earlier global no-popup implementation; the 1 December validation above is historical.

## 3 December 2026 — Restore the original popup presentation

Compared the catalogue/details popup with d06d377’s parent and restored that exact component layout, including its dark trash illustration, translucent dim, single question and top-right CloseIcon. Loading/duplicate guards remain. The Catalogue details meatball already includes the saved-state Remove from Wishlist action; it is retained. Changes remain on main.

Top-right X is present and cancels; the popup uses its prior question/button wording without a generic item-name subtitle. The scoped rule remains: only Top 5 removes immediately. Focused Jest: 4 suites / 27 tests passed, including restored popup copy, light/dark top-right X positioning and cancellation, confirmation guards and applicable menu/Top 5/deferred-opening regressions. Targeted ESLint passed with no errors; warnings remain in existing/restored screen code. Changed TS/TSX syntax and popup relative-import checks passed. Device screenshots, native builds and live API checks were not run.
