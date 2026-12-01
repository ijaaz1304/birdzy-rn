# Birdzy crop and Top 5 correction port — 25 November 2026

Source: [Mushroom commit 902ec0b](https://github.com/Trackzio-Mobile-Apps/mushrooms-reactNative/commit/902ec0b9a06f3ec7c659e83f2e6a15e31dd5915f). Changes are adapted on this app’s existing Top 5 work branch, rather than copying Mushroom navigation, native module names or storage rules.

## Implemented

The crop editor fits the complete photo initially, and confirmation without edits exports that complete image. Four independently draggable corners resize the free-form selection; the grid, dimmed surround and exported rectangle follow it. Pan, pinch, clockwise rotation, cancellation and export retry remain available. Rotation reselects the whole oriented photo. Corners stay inside the visible photo, including narrow images whose displayed side is smaller than the usual 64pt minimum. Export failures retain the editor and report development diagnostics.

The applicable photo review, selected-photo badges/next slot, report form and detail-menu alignment changes are ported using this app’s components and theme. Review photos remain dynamic; only the source SVG frame/badges are reused. Photo Top 5 results show the no-match feedback card; catalogue and Birdzy’s existing sound/wizard flows keep their own surfaces. Candidate names/scientific labels are single-line. A no-match report opens the existing report form and sends the written message plus shown candidate names through the app’s existing feedback service only on explicit submission. Success is reported after that request resolves; failures offer an error message. No report was sent to a live service during implementation.

The existing BirdCrop exporter and 1920px / 0.92 defaults are retained. Uploads use posts/images/{userId}; saved user photos use Firebase media URLs while catalogue URLs remain public GCS. One- and two-photo review use the ported layout. The closer-photo tip remains icon-free, once per installation, after Add Another Photo.

No Storage rules, backend endpoint/schema, environment variables, package versions or native exporter code changed. Existing menu visibility, subscription/quota checks, wishlist confirmation and external camera return contracts remain in place.

## Data and setup

No-match reports use the existing product feedback transport/domain: Minerals for Rockzy, Plants via Plantzy’s product webhook, Insects for Insecto and Birds for Birdzy. Saved image fields remain excluded from specimen update payloads. User capture URLs stay ahead of catalogue references. New user-scoped paths have an anonymous fallback and sanitize path separators where applicable. These UI changes use the native crop exporter already present on the Top 5 branch; they add no new native dependency.

## Actual validation

Focused regressions passed: 8 suites / 49 tests, covering crop rectangle/corner bounds, request/cancellation behavior, no-match request handoff, saved-photo helpers and existing Top 5 autoplay; app-specific review/host/screen tests were included where available. The narrow-photo corner case has an explicit regression. TypeScript passed with --noEmit --moduleResolution bundler --module esnext. Scoped ESLint has zero errors. Handover checker passed (14 pages / 323 local links).

No device visual comparison, gesture/EXIF/exported-pixel test, live upload/feedback/backend test, native build or signed release was performed for this port. Mushroom’s device results in the source commit do not verify this app.

## Open acceptance — owner unassigned

On iOS and Android verify light/dark and small screens; tall, wide and thin photo initial selection; dragging all corners, pan/pinch and all rotations; export/cancel/retry; first/second review and removal/replacement where available; selected thumbnails and free-scan banner; report form/keyboard and successful/failed delivery on an approved test backend; wishlist/menu eligibility; saved user photos and unaffected catalogue/feed images. Native and release acceptance remain open.

## 2026-11-26 — User-photo carousel backdrop

The details carousel now renders user photos fully contained and sharp over a blurred, cover-sized copy of the same photo, with a subtle dark scrim. Only the backdrop is blurred (iOS radius 28; Android radius 12). Existing provenance selects user photos; reference/database photos keep their cover display. Paging, labels and controls remain in place. No upload/compression changes are included.

Validation: focused Jest regression tests passed (7 tests in 2 suites), including user/reference layer assertions. Command: `node node_modules/jest/bin/jest.js __tests__/identification/photoCarouselFigma.test.tsx __tests__/responsive/carouselResize.test.tsx --runInBand --silent --testTimeout=30000`. Birdzy and Mushroom initially hit the default 5-second timeout during concurrent cold startup; reruns with the explicit timeout passed. Native builds and device visual checks were not run.

Open QA: verify portrait/landscape and local/uploaded photos, light/dark mode, loading/failure, swipe/arrows and rotation on iOS and Android. Confirm blur never obscures the foreground subject. Owner and acceptance remain unassigned. Commit and push authorized on 2026-11-26.

## 1 December 2026 follow-up

The crop frame now translates on one-finger drag, with an opaque navigation header and clipped stage. Top 5 photos load only around the active page and autoplay pauses after vertical scrolling begins; whole cards open details and report success uses a toast. See [current flow and acceptance notes](handover/FLOWS.md) and [validation](handover/CHANGELOG.md). Existing native crop modules and app-specific APIs are retained. Device/FPS acceptance remains open.
