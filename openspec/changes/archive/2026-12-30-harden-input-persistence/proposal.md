# Harden Input Persistence

## Why

The persistence feature shipped with a verification gap and some duplication. Its two load-bearing promises — "the reset recalculates every panel" and "the last keystroke survives closing the tab" — rest on code paths no test touches: the DOM stub's `dispatchEvent` is a no-op, and the `pagehide` wiring is never exercised, so deleting either line keeps the suite green while the feature breaks in the browser. The reset also re-derives state that its own input events already wrote, and a reset on the Optimize tab solves the Pareto frontier eleven times over.

## What Changes

- **Test the reset's contract** — a DOM stub whose `dispatchEvent` reaches the registered listeners, plus an assertion that the reset makes the panels recalculate from the defaults.
- **Test the unload flush** — dispatch `pagehide` on a window stub and assert the pending write lands.
- **Simplify `resetInputs`** — drop the re-derivation loop; the dispatched `input` events already funnel every shared key through `syncSharedInput → setValue`.
- **Solve the frontier once per reset** — debounce the solver call in `src/pareto-table.ts`, so a reset triggers one solve instead of one per Optimize input.
- **Flush when the page is hidden** — `visibilitychange` → `hidden` alongside `pagehide`, matching the wording the spec already uses.
- **Load the payload once** — memoise `loadPersisted()` instead of parsing the same JSON twice per page load, and ignore stored keys outside the shared set.
- **Tidy** — correct the misleading comment in `src/main.ts`, fold the two panel loops in `initSharedState` into one, and use the exported `STORAGE_KEY` in the specs.
- **Align the spec text** — the reset re-persists the documented defaults; it does not clear the stored values.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `input-persistence`: the flush also covers a hidden page, the reset re-persists the defaults and recalculates every panel with a single optimiser run, and only the shared inputs are stored.

## Impact

- **Modified**: `src/input-store.ts` (hidden-page flush, memoised load, key filter), `src/shared-state.ts` (simplified reset, single panel loop), `src/pareto-table.ts` (debounced solver), `src/tabs.ts` (one load instead of two), `src/main.ts` (comment), `src/__tests__/input-store.test.ts`, `src/__tests__/shared-state.test.ts`, `src/__tests__/tabs.test.ts`.
- **Unchanged**: the finance model (`src/calculator.ts`, `src/buy-vs-rent.ts`, `src/pareto-solver.ts`), the CLI package, the stored payload shape (`homer-inputs-v1`, version 1), dependencies (none added).

## Non-goals

- **A new store key or payload shape** — `homer-inputs-v1` stays as it is, so state already in a user's browser keeps working.
- **Persisting the screening thresholds** — they keep their own key and their own reset control.
- **Changing any finance formula** — this change touches plumbing, tests, and wording only.
- **A browser test harness** — jsdom is not a dependency; the DOM stubs stay hand-written.
- **Cross-device sync, named scenarios, shareable links** — still out of scope.
