# Persistent Inputs

## Why

Every input in Homer lives only in the DOM. Close the tab, reopen the PWA, and you're back to square one — 3.5M price, 200 sq ft, the same twelve numbers retyped on every visit. Users evaluating one flat type the same price, size, and rent over and over; Homer makes them do it again each time. And once the numbers are gone there is no way back to the defaults, so a typo (a negative price, a size of 20000) is unrecoverable without editing every field by hand.

## What Changes

- **Persist the 11 shared inputs** to `localStorage` under `homer-inputs-v1`, written through the existing `syncSharedInput` funnel — one call site covers all four panels.
- **Restore on load** inside `initSharedState()`, the module `main.ts` already calls first, so every panel starts from the same persisted numbers before any panel renders.
- **Restore the active tab**, so Homer reopens where you left it.
- **Debounced writes** (~300 ms) with a flush on `pagehide`, so typing stays responsive and the last keystroke still lands.
- **A "Reset inputs" button** in the header that clears the persisted values and puts every field back to its documented default, leaving the active tab alone.
- **Fail-safe fallback**: missing, corrupt, or version-mismatched stored state falls back to the HTML defaults.

## Capabilities

### New Capabilities
- `input-persistence`: shared input values and the active tab survive a reload, and a reset control restores the documented defaults.

### Modified Capabilities
- None.

## Impact

- **New files**: `src/input-store.ts` (localStorage read/write + debounce), `src/__tests__/input-store.test.ts`.
- **Modified**: `src/shared-state.ts` (restore + save hook), `src/tabs.ts` (persist and restore the active tab), `index.html` (Reset button), `src/styles/base.css` (button styling), `README.md`.
- **Unchanged**: `src/calculator.ts`, `src/buy-vs-rent.ts`, `src/pareto-solver.ts`, `src/validation.ts`, the CLI package, dependencies (none added).

## Non-goals

- **Panel-local inputs** — `mortgagePeriod`, `downPayment`, and `holdingPeriod` exist on three panels but are not shared, so they are not persisted; their edits still die on reload.
- **Named scenarios or slots** — one stored scenario: the last thing typed. No save/load list.
- **Shareable links** — inputs are not encoded in the URL.
- **Server-side sync** — no account, no cross-device sync.
- **Persisting the screening thresholds** — already persisted separately under `homer-thresholds-v1`.
- **Changing any finance formula** — persistence moves numbers, it does not change what they mean.
