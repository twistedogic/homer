## 1. Compact currency formatter

- [x] 1.1 Add `formatCompactCurrency` to `src/formatting.ts`: values ≥ 1,000,000 become `M` with one decimal and a trailing `.0` trimmed (`1.2M`, `1M`), values ≥ 1,000 become `K` (`412K`, `1.5K`), and anything smaller stays a whole number (`940`, `0`). Negative values keep a leading `-`; no `HKD` prefix — the strip's label carries the unit — **0.5h**
- [x] 1.2 Add `formatCompactSignedCurrency` alongside it: the same magnitudes with an explicit `+` on positive values, for the two difference numbers (total P/L, wealth gap) — **0.25h**
- [x] 1.3 Cover both in `src/__tests__/formatting.test.ts`: zero, 940, 1,000, 1,500, 412,000, 1,234,567, a negative value, and the signed variant — **0.5h**

## 2. Zoom-safe input sizing

- [x] 2.1 Set `.form-group input` to `font-size: 16px` in `src/styles/calculator.css` — this one rule covers all 51 inputs across the four panels — **0.25h**
- [x] 2.2 Set `.threshold-input-group input` and `.threshold-preset-select` to `font-size: 16px` in `src/styles/screening.css` — **0.25h**
- [x] 2.3 Confirm no other editable control is under 16px: grep the stylesheets for `input`, `select`, and `textarea` rules and check each font-size — **0.25h**

## 3. Unfinished values

- [x] 3.1 Guard `syncSharedInput` in `src/shared-state.ts`: return without writing when the source value parses to NaN, so no panel ever receives the string `"NaN"` — **0.5h**
- [x] 3.2 In `src/calculator-ui.ts`, skip the `classList.toggle('invalid', …)` call for a field whose value is empty, while still counting it as invalid so no results are computed from it — a non-empty value that fails a range rule is still flagged — **0.5h**
- [x] 3.3 Make the same change in `src/buy-vs-rent-ui.ts` — **0.25h**
- [x] 3.4 Extend `src/__tests__/shared-state.test.ts`: a NaN source value leaves the other panels' fields untouched and leaves `sharedState` unchanged — **0.5h**

## 4. Strip markup and styles

- [x] 4.1 Add three strip elements to `index.html` — `calc-summary`, `scr-summary`, `bvr-summary` — each directly above its panel's `.layout`, inside the panel div so it hides with the tab — **0.5h**
- [x] 4.2 Add `.summary-strip` to `src/styles/base.css`: `display: none` by default, and inside `@media (max-width: 768px)` `display: grid` with `grid-auto-flow: column; grid-auto-columns: 1fr`, `position: sticky; top: 0`, an opaque `var(--panel-bg)` background, a border, and a `z-index` above the panels — **1h**
- [x] 4.3 Add `.summary-label` and `.summary-value` styles: an 11px uppercase label and an 18px value, reusing the existing positive/negative colour vocabulary for negative figures — **0.5h**
- [x] 4.4 Give each strip `aria-live="polite"` so a screen reader announces the updated figures — **0.25h**

## 5. Strip content

- [x] 5.1 Calculator: in `displayResults` (`src/calculator-ui.ts`), write IRR, the compact NPV, and the compact signed total profit/loss into `#calc-summary` in the same call that fills the results container — **1h**
- [x] 5.2 Screening: in `renderScreening` (`src/screening-ui.ts`), write the overall verdict and the IRR into `#scr-summary`, reusing the existing `scr-overall--pass` / `--marginal` / `--fail` classes for the verdict — **1h**
- [x] 5.3 Buy vs Rent: in `render` (`src/buy-vs-rent-ui.ts`), write the compact signed wealth gap and the compact signed monthly difference into `#bvr-summary` — **1h**
- [x] 5.4 Confirm each strip keeps its last valid reading when the inputs fail validation — the renderers already return early — **0.25h**

## 6. Verification and release

- [x] 6.1 `npm test` — all specs pass — **0.5h**
- [x] 6.2 `npm run build` (tsc + vite) — no type errors — **0.5h**
- [x] 6.3 In DevTools at 390px and 768px: the strip sticks while the form scrolls, nothing overflows horizontally, and the desktop layout at 1200px is unchanged — **0.5h**
- [x] 6.4 On a real iPhone: focusing a field does not magnify the page, and switching tabs with the keyboard open does not leave the page magnified — **0.5h**
- [x] 6.5 Bump `CACHE_NAME` in `public/sw.js` from `homer-v1` so the cache-first service worker stops serving the old bundle — **0.25h**
- [x] 6.6 Add a line to the README Features list: phone inputs no longer zoom the page, and a summary of the result stays visible while you type — **0.25h**
- [x] 6.7 `openspec validate mobile-input-experience` — clean — **0.25h**
