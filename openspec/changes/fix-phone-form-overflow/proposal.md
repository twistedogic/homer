# Fix the Phone Form Overflow

## Why

On an iPhone 16 the page zooms in the moment a field is focused. The cause is not the field size — every input is already 16 px — it is that the page is wider than the screen. The cash flow table's minimum width stretched its card to 510 px inside a 393 px screen, so Safari scaled the whole page down to ~77 % to fit. At that scale the 16 px inputs render below 16 px, and focusing one makes Safari zoom back in. The same overflow is why the form card is 494 px wide while the navigation bar is 361 px.

## What Changes

- **The layout grid tracks may shrink below their content** (`minmax(0, 1fr)`), so a wide table can no longer stretch its card past the screen edge.
- **Wide tables scroll inside their card** instead of widening the page: the cash flow table and the screening table get horizontal scrolling of their own.
- **Phone-sized type** for the metric figures and the cash flow table, so two columns of currency fit a phone screen.
- **The threshold rows stack on a phone**, the label above its two boxes, so the screening panel's controls stop stretching the page.
- **The panel card gets the same width as the tab navigation bar** on a phone.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `mobile-input`: adds the requirement that the form fits the phone viewport — no sideways scrolling, and the card as wide as the navigation bar.

## Impact

- **Modified**: `src/styles/base.css` (the layout grid), `src/styles/calculator.css` (the metrics grid, the cash flow table, phone type sizes), `src/styles/screening.css` (the screening table, the threshold rows).
- **Unchanged**: the markup, the model, the CLI, dependencies (none added). The service worker cache name is already bumped to `homer-v4` in the same release, so the new CSS reaches returning users.

## Non-goals

- **Blocking pinch zoom** — `maximum-scale=1` and `user-scalable=no` would "fix" the zoom by taking the zoom away from the user. The overflow is removed instead.
- **Changing what the tables show** — the cash flow table keeps its full currency figures and scrolls sideways inside the card.
- **A layout test in the suite** — the project has no DOM or browser test setup; the layout is verified in a real browser at a phone viewport.
- **Any change to the finance model or the numbers.**
