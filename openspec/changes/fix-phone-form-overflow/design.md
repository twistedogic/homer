# Design

## Context

Homer's panels are CSS grids. A grid track written as `1fr` is really `minmax(auto, 1fr)`: its *minimum* is the content's min-content width, so a child that cannot shrink — the cash flow table, six columns of currency — pushes the track, the card, and the page wider than the screen.

Measured on an iPhone 16 viewport (393 CSS px) before the change: the page's scroll width was 510 px, the panel card 494 px, the navigation bar 361 px, and the tab bar's own overflow made Safari scale the whole page to ~77 %. At that scale a 16 px input renders below 16 px, and iOS Safari zooms in on focus when the focused element is under 16 px.

## Goals / Non-Goals

**Goals:**
- The page is never wider than the screen, on any tab.
- The card is as wide as the navigation bar.
- No field renders under 16 px, so focusing one cannot zoom the page.
- No number changes and no markup changes.

**Non-Goals:**
- Taking pinch zoom away from the user.
- Making every table fit without scrolling.
- A layout test in the suite.

## Decisions

### `minmax(0, 1fr)` for the grid tracks

A track written `1fr` cannot shrink below its content's min-content width. `minmax(0, 1fr)` sets the minimum to zero, so the track is the space available and the card always matches the navigation bar.

Alternative considered: `overflow: hidden` on the card. Rejected — it hides the overflow instead of fixing it, and the table would be cut off rather than scrollable.

### Wide tables scroll inside their card

The cash flow table (six currency columns) and the screening table cannot fit a phone card. Both now scroll sideways inside their own container, the way the Pareto table already did with `overflow-x: auto` on `.optimize-table-wrapper`.

Alternative considered: shrink the type until the tables fit. Rejected — the cash flow figures are the point of the table; making them unreadable to avoid a scroll bar is a bad trade. The type is still reduced a little on a phone (see below), so the scroll is short.

### Phone-sized type for the metric figures

The metrics grid is two columns of currency. At 28 px, "HKD 1,435,519" is wider than half a phone card and pushes the grid out. On a phone the figures drop to 20 px, and the cash flow table drops to 11 px with tighter padding, so both fit without a sideways scroll.

### The threshold rows stack on a phone

The threshold row is `120px 1fr`: a label beside the pass and marginal boxes. Its `1fr` track inherits the same min-content problem — the two box groups are 307 px wide — and stretched the screening panel to 522 px. On a phone the label sits above its boxes.

### No `maximum-scale=1` in the viewport meta

The usual "fix" for iOS focus zoom is `<meta name="viewport" content="width=device-width, maximum-scale=1, user-scalable=no">`. It does not stop the focus zoom — the field is still under 16 px once the page is scaled — and it takes pinch zoom away from the user, which is an accessibility regression. The overflow is removed instead, and the fields stay at 16 px.

## Risks / Trade-offs

- **The cash flow table now scrolls sideways on a phone** → the year and the net cash flow are the columns that matter; the rest scroll. The mobile summary strip already carries the headline figures.
- **`minmax(0, 1fr)` lets a card shrink below its content** → a table that is wider than the card now overflows its container instead of the page. Every such table has a scrolling container, verified on all four tabs.
- **The layout is verified in Chrome, not Safari** → the measurements (page width, card width, page scale) are the same quantities Safari uses, but the focus zoom itself can only be confirmed on the device.

## Migration Plan

None. CSS only. The service worker cache name is already bumped to `homer-v4` in this release, so the new stylesheet reaches returning users instead of the cached one.

## Open Questions

None.
