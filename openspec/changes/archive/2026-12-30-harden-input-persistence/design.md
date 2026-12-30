# Design

## Context

`src/input-store.ts` (added by the `persist-inputs` change) keeps the 11 shared inputs and the active tab in `localStorage` under `homer-inputs-v1`. `initSharedState()` restores the stored values into every panel that carries a key, `initTabs()` restores the active tab, and `resetInputs()` in `src/shared-state.ts` writes each input's `defaultValue` back and dispatches a synthetic `input` event so the panels recalculate.

Two of those paths are unverified. Vitest runs in the `node` environment with no DOM library, so `src/__tests__/shared-state.test.ts` stubs `document` by hand — and its stub implements `dispatchEvent() { return true; }`, a no-op. Nothing asserts that the reset actually reaches the panels' listeners, and nothing asserts the `pagehide → flushStore` wiring that `src/input-store.ts` installs at import time. The reset also re-derives `sharedState` and the store snapshot from the DOM after the dispatch, work the dispatched events already did, and a reset on the Optimize tab triggers the Pareto solver once per Optimize input.

## Goals / Non-Goals

**Goals:**
- The reset's contract — every panel recalculates from the restored defaults — is covered by a test that would fail if the synthetic `input` event stopped being dispatched.
- The unload flush is covered by a test that fires the event, not by calling the flush function directly.
- One write path and one source of truth: the reset reaches the store through the same funnel a keystroke uses.
- One Pareto solve per reset, not one per input.
- The stored payload holds the shared inputs and nothing else.

**Non-Goals:**
- A jsdom or browser test harness — the DOM stubs stay hand-written.
- Changing the stored payload shape or the storage key; `homer-inputs-v1` version 1 stays as it is.
- Any change to the finance model or to the panels' rendering.

## Decisions

### The reset reaches the store through the `syncSharedInput` funnel

`resetInputs()` currently dispatches a synthetic `input` event on every input and then walks the 11 shared keys again, re-reading the DOM, rewriting `sharedState`, calling `setValue` a second time, and replacing the snapshot with `seedStore(values)`. That second walk is redundant: the Calculator panel carries every shared key, so each of its 11 dispatches already runs `syncSharedInput(key, 'calc')`, which updates `sharedState`, mirrors the value into the other panels, and calls `setValue`. The reset becomes the dispatch loop and nothing else.

Alternative considered: keep the explicit re-derivation as a safety net. Rejected — it is a second source of truth for the same 11 numbers, and it disagrees with the funnel whenever a value is unparseable. The funnel's rule (an empty or half-typed field is not yet a value) is the one the panels already follow.

The assumption that makes this safe — *the Calculator panel has an input for every shared key, and that input is wired to the shared funnel* — is now two tests rather than a comment: one asserts the Calculator panel has an input for every shared key, and `src/__tests__/calculator-ui.test.ts` drives the real panel and asserts a keystroke reaches the other panels and the store. Without the second one, a refactor that dropped the `syncSharedInput` call from the Calculator's listener would leave every test green while both typing and the reset stopped persisting.

### One solve per reset: debounce inside `src/pareto-table.ts`

`initParetoTableListeners()` calls `runParetoSolver()` on every `opt-*` input event, so a reset on the Optimize tab schedules eleven solves and eleven table renders. The solver is cheap (120 combinations), but the renders are visible churn.

The debounce belongs in `pareto-table.ts`, which already owns the input listener. The alternative — calling the solver once at the end of `resetInputs()` — would make `shared-state.ts` import `pareto-table.ts`, and `pareto-table.ts` already imports `shared-state.ts`; that is a cycle. Instead the listener coalesces its calls: a pending run is cancelled and rescheduled, so a burst of input events produces one solve. `switchTab('optimize')` keeps calling `runParetoSolver()` directly, so opening the tab still renders immediately, and it cancels any pending scheduled run first.

### Flush on `visibilitychange` as well as `pagehide`

The requirement already says a pending write is flushed "when the page is hidden or unloaded", but only `pagehide` is wired. `pagehide` fires on navigation, unload, and bfcache entry — not when the user merely hides the tab. Adding a `visibilitychange` handler that flushes when `document.visibilityState` becomes `hidden` matches the requirement's wording and covers the mobile-Safari case where `pagehide` is unreliable. The listener goes on the **document**, not the window: the event is fired at the document, so a window listener only sees it if it bubbles — a headless-browser check showed a synthetic `visibilitychange` never reaching a window listener. `flushStore()` is idempotent — it writes only when a write is pending — so listening to both is free.

Alternative considered: `pagehide` only. Rejected — it leaves the "hidden" half of the requirement unimplemented.

### One parse per page load

`initSharedState()` and `initTabs()` each call `loadPersisted()`, so the same JSON is parsed twice on every load. The store module memoises the load: the first call parses and caches, later calls return the cached payload. The cache is never invalidated within a session — the store's own snapshot is the source of truth once the app is running, and the stored payload is only read at startup.

Alternative considered: pass the loaded payload from `initSharedState()` to `initTabs()`. Rejected — it couples two initialisers that `main.ts` calls independently.

### The payload holds the shared inputs and nothing else

`loadPersisted()` copies every numeric entry of the stored `values` object into the snapshot, casting the key to `SharedKey` without checking it. A payload carrying a key outside the shared set is therefore accepted into the parsed object — but it never reaches an input (the restore only looks up the 11 shared keys) and never reaches the store: `initSharedState()` seeds the snapshot with `seedStore({ ...sharedState })`, and `sharedState` holds exactly the 11 shared keys, so the snapshot is replaced wholesale rather than merged.

The behaviour is right; what was missing was proof. A spec now stores a payload with an extra key and asserts that it reaches no input and lands in no written payload.

Alternative considered: filter the key set inside `loadPersisted()`. Rejected — it needs `SHARED_KEYS` at runtime, and `input-store.ts` importing `shared-state.ts` closes a cycle (`shared-state.ts` already imports the store). The observable behaviour is identical, so the filter would buy a cycle and nothing else.

### A listener-aware DOM stub, not jsdom

The reset's contract is "the panels recalculate". To test that, the stub's `dispatchEvent` has to reach the listener the panel registered — so the stub grows a listener map and `addEventListener`/`dispatchEvent` that call it. That is the smallest thing that makes the contract testable without a DOM library.

Alternative considered: jsdom. Rejected — it adds a dev dependency to a project whose web app has zero runtime dependencies and whose test suite deliberately stubs the DOM by hand. Alternative considered: assert the number of dispatched events instead of their effect. Rejected — it tests the implementation rather than the behaviour, and would still pass if the event carried the wrong type.

### Tidy-ups that ride along

`src/main.ts` carries the comment "Wired after the panels so the reset events reach every listener", which is not why the listener is registered last — the reset dispatches events on the inputs, whose listeners the panel initialisers attach; the click listener's order is irrelevant. The comment goes. `initSharedState()` walks `PANELS` twice, once to find the first element and once to restore the value; the restore value is known before the walk, so the two loops merge. `STORAGE_KEY` is exported but unused, because the specs hardcode `'homer-inputs-v1'`; the specs import it instead.

The DOM stub was written three times over — once per spec file — so it moves to `src/__tests__/dom-stub.ts` and the three files import it. The Buy vs Rent spec also stops reaching into a listener map and dispatches a real `input` event instead.

## Risks / Trade-offs

- **The stub diverges from the browser** → a test can pass while the browser misbehaves. Mitigation: the stub stays minimal — a listener map plus a dispatch that calls the registered handler with the event — and asserts behaviour (the panel's handler ran), not the event's internals.
- **Deleting the reset's re-derivation assumes the Calculator panel carries every shared key and wires it to the funnel** → a shared key added to `SHARED_KEYS` without a Calculator input, or a listener that stops calling `syncSharedInput`, would leave the store stale after a reset (the screen shows the defaults, a reload brings the old numbers back). Mitigation: one spec asserts the Calculator panel has an input for every shared key, and another drives the real Calculator panel and asserts a keystroke reaches the store.
- **The debounced solver shows the Pareto table a beat later** after a keystroke in the Optimize panel. Mitigation: the delay is one animation-frame-scale tick, and the solver already defers its work by 10 ms; the tab switch path still solves immediately.
- **The memoised load can serve a stale payload** if something writes to `localStorage` after the first read. Mitigation: nothing writes to the key outside the store module, and the specs reset modules between cases.
- **The `visibilitychange` flush can fire while the app is still alive** (the user simply switches tabs). Mitigation: `flushStore()` writes only when a write is pending, so a hidden-but-alive page performs at most one extra write.

## Migration Plan

None. The storage key, the payload shape, and the version stay as they are, so state already in a user's browser keeps loading. The service worker cache name is bumped (`homer-v3` → `homer-v4`): the worker is cache-first, so without a bump the precached `index.html` keeps pointing returning users at the previous bundle.

## Open Questions

None.
