## Why

Homer is used on phones, and the phone experience is the worst part of the app. iOS Safari zooms the viewport whenever a field is focused, because every input renders at 14px — under the 16px threshold iOS insists on — and the magnification sometimes sticks after the keyboard closes. The number you are judging (IRR, NPV, the wealth gap) sits below a 14-field form, so you type a value, scroll past the answer, scroll back up, and repeat. And a half-typed number ("3." in a `type="number"` field) is treated as invalid: the field flashes red, and the literal string `NaN` is written into the shared price field of the other three tabs.

## What Changes

- **Inputs render at 16px.** iOS Safari auto-zooms on focus when the focused control's computed `font-size` is below 16px. Bumping the three input/select rules to 16px removes the zoom and the stuck-zoom that follows a tab switch with the keyboard open.
- **Empty fields stop being flagged invalid.** A field the user has cleared, or is halfway through typing, reports an empty value — not yet wrong. The red invalid treatment is reserved for a value that is out of range or not a number.
- **A half-typed number stops leaking across tabs.** `syncSharedInput` writes `String(NaN)` into the other panels' shared fields. It now ignores a non-numeric source value, so no tab ever displays `NaN`.
- **A sticky summary strip on each results panel.** On phones, the headline answer (IRR / NPV / total P&L for the Calculator, the PASS-MARGINAL-FAIL verdict and IRR for Screening, the wealth gap and monthly difference for Buy vs Rent) is pinned to the top of the viewport while the form scrolls underneath it. Currency in the strip is compacted for narrow columns (`412K`, `1.2M`, `-340K`).

## Capabilities

### New Capabilities

- `mobile-input`: phone behaviour of the input fields — no viewport zoom on focus, no invalid treatment for an unfinished value, no `NaN` propagation between tabs.
- `mobile-summary-strip`: a sticky, compact headline of the current result, shown on phones on the Calculator, Screening, and Buy vs Rent panels.

### Modified Capabilities

- None.

## Impact

- **Modified**: `src/styles/calculator.css`, `src/styles/screening.css` (font sizes), `src/formatting.ts` (compact currency), `src/shared-state.ts` (NaN guard), `src/calculator-ui.ts`, `src/screening-ui.ts`, `src/buy-vs-rent-ui.ts` (strip writes, invalid-paint rule), `index.html` (three strip elements).
- **New**: `src/__tests__/formatting.test.ts` cases for the compact formatter.
- **Unchanged**: every finance model (`src/calculator.ts`, `src/buy-vs-rent.ts`, `src/pareto-solver.ts`, `src/threshold-config.ts`), the CLI package, `input` element types, dependencies (none added).

## Non-goals

- **Changing `type="number"` to `type="text"`.** `inputmode` on a text input is unreliable in the iOS WKWebView that the installed PWA runs in; `type="number"` is what guarantees the numeric keypad.
- **A two-column field grid on phones.** The strip already answers "what did I just change"; halving the scroll is a separate change.
- **`enterkeyhint` / next-field focus advance.** iOS's number pad has no Enter key, so the flow cannot work on the platform that has the problem.
- **Input persistence.** `persist-inputs` is a separate, already-open change; this one lands first.
- **Desktop input polish** — spinner arrows, scroll-wheel value changes.
