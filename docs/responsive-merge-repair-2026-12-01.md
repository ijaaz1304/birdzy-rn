# Birdzy responsive merge repair — 1 December 2026

Scope: `feat/responsiveness`, starting at `967047b`. Compared with `codex/birdzy-identification-figma` (`3c87cd0`) and the responsive pre-merge parent `db0e97b`. The identification branch was used for comparison and was not edited.

## Findings and implemented repairs

The main merge replaced some responsive Home components with their older fixed artwork layouts. The baseline responsive checks reproduced four failures: the growing Bird Corner card contract was lost, its text/library contracts were lost, identification titles stopped scaling, and shared buttons began shrinking their labels.

- **Explore Near You on Home and Catalogue:** use the supplied dark map image in dark mode, at full opacity, with no duplicate light-map outline. Light mode retains its existing map and outline. Larger accessibility text receives full-width copy; the decorative map is omitted instead of adding an extra illustration row below the button. Description text scales with the rest of the copy. Whole-banner press and location-dependent CTA remain available.
- **Your Bird Corner / Sound Library:** restore content-sized cards and bounded wrapping copy, with a 136-point minimum for the small cards and 72-point minimum for the library row. Keep illustrations at their design dimensions as cards grow. Light mode uses the existing separate art fragments. Dark mode displays fixed, clipped regions of the supplied dark card artwork, preserving its teal icons and background rather than stretching the bitmap. The supplied dark raster background is `#082B36`.
- **Identify by Sound / Photo cards:** restore accessibility font scaling and the existing stacked layout for enlarged text, while retaining the newer dark assets and colors.
- **Identify banner:** replace the width-driven fixed aspect constraint with a 154-point design minimum. The 96-point image plus vertical padding already needs 128 points; a 280-point-wide card at the former aspect ratio was only about 110 points tall. The banner can now grow for its copy and artwork.
- **Shared buttons:** retain wrapping at the requested text size instead of `adjustsFontSizeToFit` shrinking labels.

Explore request, cache, location and wishlist service implementations from the merge remain in place. The initial UI repair did not merge or cherry-pick another branch; the subsequent main integration is recorded below.

## Validation

- Baseline responsive run: 19 suites, 100 tests passed / 4 failed.
- After final repair: 21 suites / 125 tests passed. Command: `node node_modules/jest/bin/jest.js __tests__/home/HomeExploreNearYouSection.test.tsx __tests__/responsive __tests__/collection/collectionResponsive.test.tsx __tests__/camera/soundResponsive.test.tsx --runInBand --silent --testTimeout=30000`.
- Added Explore cases at widths 320, 393 and 768 in both themes at 1× and 2× text; added dark-art/large-text Bird Corner coverage.
- Dark asset verifier passed: 416 registry references, 46 obsolete assets absent, all relative source asset references resolve.

Scoped ESLint across all eight changed source files finished with 0 errors and 23 style warnings. Full TypeScript check passed (`tsc --noEmit --moduleResolution bundler --module esnext`). Parsed all 986 source JS/TS files with no syntax errors. Static checks also uncovered and repaired a merge-broken popup content wrapper, restored the dark delete-account icon slot, and restored the centered location-onboarding hero option while retaining measured shrinking/scroll behavior. Settings, onboarding and popup regressions are covered in the final test run. Jest validates props/state/layout contracts with mocked native rendering, not native pixel layout. No native build or simulator/device visual comparison was run.

## Pending device acceptance

Owner unassigned. Verify Home and Catalogue's standalone Explore banner in Light/Dark at default, medium and maximum font/display sizes; verify map art/outline, copy/button spacing and location CTA. Check Bird of the Day, Ask AI, Sound Library and both identify-entry cards for clipping or stretched artwork. Check representative shared action buttons across authentication, settings and subscription flows. Native iOS/Android visual acceptance remains open.

Commit and push authorized on 1 December 2026; integrate the newly updated main before pushing.

## Latest main integrated — 1 December 2026

Pulled `origin/main` (`9dfd535`, the merged Top 5 identification changes) into local main, then merged it into `feat/responsiveness` after repair commit `c3eacde`. Preserved the responsive Home/Explore fixes and measured onboarding layout rather than reintroducing fixed artwork or disabled text scaling. Combined main's native crop/two-photo flow, hidden Rotate, user-photo hero layers, interaction-stopped autoplay and wishlist toasts with responsive sound layouts and header/menu positioning. New Top 5 cards now use their measured width and font size to stack when the name column becomes too narrow.

Updated Explore test fixtures for the callable auth store and toast context used by shared request ownership. Final integration validation: 85 suites / 456 tests passed across responsive/Home, camera/crop, identification, Explore/cache/wishlist, carousels and photo helpers. Full TypeScript check passed with bundler resolution and esnext modules. Dark asset verifier passed (416 registry references; 46 obsolete assets absent). Scoped lint across 13 integration-sensitive source files: 0 errors / 126 warnings. Source parse scan: 1002 JS/TS files, no syntax errors. Native builds/device visual checks remain open; QA owner unassigned.

Commit/push authorized to both Birdzy remotes for the existing responsive branch. Primary checkout will return to `feat/responsiveness` after the merge is pushed.
