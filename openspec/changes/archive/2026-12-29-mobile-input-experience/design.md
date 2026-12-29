## Context

Homer's model layer is sound; the phone experience is not. Three independent defects stack up:

**The zoom.** iOS Safari magnifies the viewport when a focused form control has a computed `font-size` below 16px. Every editable control in the app renders at 14px:

| Control | Rule | Covers |
|---|---|---|
| `.form-group input` | `src/styles/calculator.css:38` | all 51 inputs across the four panels |
| `.threshold-input-group input` | `src/styles/screening.css:224` | the screening threshold fields |
| `.threshold-preset-select` | `src/styles/screening.css:154` | the threshold preset `<select>` |

The zoom does not reliably reverse: if the focused field is inside a panel that goes `display:none` (a tab switch with the keyboard still open), the magnification sticks and the user is left with a giant page.

**The scroll.** `src/styles/base.css:53` collapses `.layout` to one column below 768px, so the form sits above the results. On a phone the headline answer — IRR, NPV, the wealth gap — is six scrolls below the field being edited.

**The unfinished value.** `type="number"` fields report `""` mid-decimal in Chrome (`"3."` is not a valid float, so the value is sanitised away). `parseNumber("")` returns NaN, and:

- `src/calculator-ui.ts:49` and `src/buy-vs-rent-ui.ts:35` paint the field with the invalid treatment on every keystroke;
- `src/shared-state.ts:31` writes `String(NaN)` — the literal string `"NaN"` — into the shared price field of the other three panels.

Constraints: no framework, no runtime dependencies, `index.html` is the only markup file, plain CSS imported from `src/main.ts`, and one shared model feeding both the web app and the CLI. The finance models are not in scope.

## Goals / Non-Goals

**Goals:**
- Focusing any field on a phone leaves the viewport at its current zoom level.
- An empty or half-typed field is not painted as wrong; only an out-of-range number is.
- No panel ever displays `NaN`.
- The headline result of a panel is readable without scrolling away from the form.
- The strip's currency is compact enough for a narrow column.

**Non-Goals:**
- Changing `type="number"` to `type="text"` with `inputmode`. The installed PWA runs in an iOS WKWebView (`public/manifest.json` sets `display: standalone`), where `inputmode` on a text input has historically been ignored and the full QWERTY keyboard appears. `type="number"` is what guarantees the numeric keypad.
- A two-column field grid on phones, `enterkeyhint` focus advance (iOS's number pad has no Enter key), input persistence (separate open change `persist-inputs`), desktop input polish.

## Decisions

**1. Bump the existing rules to 16px; do not add a global override.**
A `input { font-size: 16px }` rule in `base.css` loses to `.form-group input` on specificity (0,1,1 vs 0,0,1) and, for equal specificity, on import order — `base.css` is imported first in `src/main.ts:1`, so `calculator.css` and `screening.css` come later and win. Editing the three rules in place removes the cascade question entirely.
*Alternative considered:* a `@media (max-width: 768px)` block — rejected, because an iPad in landscape is 1024px wide and iOS zooms there too.

**2. The strip is its own element above the form, not the results panel.**
`position: sticky` on `.results-panel` fails: that panel holds the cash-flow table (`max-height: 400px`), so a sticky panel is taller than the viewport and its bottom becomes unreachable. Sticky on `.metrics` *inside* the panel is bounded by the panel's own box, so it unpins the moment the user scrolls past the results — which is exactly when they are editing the form. The strip must therefore be a sibling **above** `.layout`, small enough never to trap content.
*Alternative considered:* `position: fixed` — rejected, it overlays content and needs a spacer.

**3. One strip element per panel, filled by the panel's existing renderer.**
Each panel already computes its numbers and writes its results container. The strip is written in the same call, so there is no second source of truth and no new render path. When the inputs are invalid the renderer returns early, so the strip keeps its last valid reading — the same behaviour the results panel already has.
*Alternative considered:* moving the metrics out of the results container into the strip — rejected, it splits one render into two DOM writes and breaks the desktop layout for no gain.

**4. Strip layout is content-agnostic.**
`grid-auto-flow: column; grid-auto-columns: 1fr` lets the same CSS serve a two-cell strip (Screening, Buy vs Rent) and a three-cell strip (Calculator) with no per-panel rules. The strip is `display: none` above 768px, so the desktop layout is byte-for-byte unchanged.

**5. Compact currency lives in `src/formatting.ts`, and only the strip uses it.**
The panel's own results keep the exact `HKD 1,234,567`; the strip shows `1.2M`. The unit moves into the strip's label (`NPV (HKD)`) so the value stays narrow. Two functions: `formatCompactCurrency` (unsigned magnitude with sign) and a signed variant for the two difference numbers (total P/L, wealth gap).

**6. The NaN guard goes in the shared funnel, not in three panels.**
`src/shared-state.ts:31` is the single place every panel's shared field passes through. One guard there stops `"NaN"` reaching the Screening, Optimize, and Buy vs Rent forms at once. Per-panel guards would be three patches for one defect.

**7. An empty field stops the invalid paint but still gates the results.**
An empty field — which is what a `type="number"` input reports while a value is half-typed, because `"3."` is sanitised away — is not yet wrong, so it does not get the red treatment. A non-empty value that fails a range rule does get it, including one that is not a number. Either way the field counts as invalid, so the panel does not compute results from it. This keeps the live-recalculation contract intact.

## Risks / Trade-offs

- **Inputs at 16px sit next to 13px labels.** → Accepted: the input is the reading surface on a phone. Labels stay at 13px; the desktop form grows by a few pixels per field.
- **The zoom fix cannot be reproduced in Chrome DevTools.** Chrome does not auto-zoom on focus, so device emulation will not show the bug or prove the fix. → Verify on a real iPhone before release; everything else in this change is verifiable in DevTools.
- **The iOS keyboard may cover the strip on a short screen.** → The strip is capped at two rows (label + value, ~64px) and is pinned to the top of the layout viewport, which is above the keyboard.
- **The strip duplicates numbers the results panel already shows.** → Both are written from one renderer call, and the panel keeps the exact figure. The duplication is the point: one is a glanceable headline, the other is the record.
- **Compact currency loses precision.** → Strip only. `formatCompactCurrency` rounds to one decimal for millions (`1.2M`), to whole thousands for thousands (`412K`), and to whole units below a thousand.
- **The strip shows the last valid reading while an input is invalid.** → Consistent with the results panel, and preferable to blanking the headline on every keystroke.
