# Tasks

## 1. Layout grid

- [x] 1.1 In `src/styles/base.css`, give the `.layout` tracks `minmax(0, 1fr)` (desktop and phone) so a wide table cannot stretch the card past the screen — **0.25h**

## 2. Panels

- [x] 2.1 In `src/styles/calculator.css`, give the `.metrics` grid `minmax(0, 1fr)` tracks and let the cash flow table scroll sideways inside `.cashflow-table-container` — **0.25h**
- [x] 2.2 In `src/styles/calculator.css`, drop the metric figures to 20 px and the cash flow table to 11 px with tighter padding on a phone, so two columns of currency fit the card — **0.25h**
- [x] 2.3 In `src/styles/screening.css`, let the screening table scroll sideways and give its rows `minmax(0, ...)` tracks — **0.25h**
- [x] 2.4 In `src/styles/screening.css`, stack the threshold label above its two boxes on a phone — **0.25h**

## 3. Verification

- [x] 3.1 Load the built app in a browser at an iPhone 16 viewport (393 × 852 CSS px) and measure every tab: the page width equals the screen width, the card matches the navigation bar, the page scale is 1, and no field renders under 16 px — **0.5h**
- [x] 3.2 Check the desktop layout at 1280 px: two cards side by side, no sideways scrolling — **0.25h**
- [x] 3.3 `npm test` and `npm run build` — the suite passes and the build is clean — **0.25h**
- [x] 3.4 `openspec validate fix-phone-form-overflow` — clean — **0.25h**

## Workflow follow-up

- Archive this change together with `harden-input-persistence` once both are verified: the service worker cache name is bumped to `homer-v4` in that change, and both changes ship in the same release.
