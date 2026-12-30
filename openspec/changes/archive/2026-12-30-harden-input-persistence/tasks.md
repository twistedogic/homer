# Tasks

## 1. Store module

- [x] 1.1 Cover the `pagehide` flush wiring in `src/__tests__/input-store.test.ts`: dispatch `pagehide` on a window stub and assert the pending write lands, instead of calling `flushStore()` directly — **0.5h**
- [x] 1.2 Flush when the page is hidden: listen for `visibilitychange` and flush when `document.visibilityState` becomes `hidden`; verify with a spec that fires the event and asserts the pending write lands — **1h**
- [x] 1.3 Memoise `loadPersisted()` so the stored payload is parsed once per session; verify with a spec that a second call does not read `localStorage` again — **0.5h**
- [x] 1.4 Keep only the shared keys on load: an unknown stored key must reach no input and land in no written payload. The behaviour already held — `initSharedState()` seeds the snapshot with the 11 shared keys, so the snapshot is replaced wholesale — so no code change was needed; verify with a spec that stores an extra key and asserts it is ignored and not written back — **0.5h**
- [x] 1.5 Use the exported `STORAGE_KEY` in the specs instead of the hardcoded `'homer-inputs-v1'` string; verify the store specs still pass — **0.5h**

## 2. Reset path

- [x] 2.1 Simplify `resetInputs()` in `src/shared-state.ts`: delete the re-derivation loop that re-reads the DOM, rewrites `sharedState`, and calls `seedStore` — the dispatched `input` events already funnel every shared key through `syncSharedInput → setValue`; verify with a spec that the stored payload holds the defaults after a reset, and that the existing reset specs still pass — **1h**
- [x] 2.2 Merge the two `PANELS` walks in `initSharedState()` into one, restoring the value in the same pass that finds the first element; verify the restore specs still pass — **0.5h**
- [x] 2.3 Fix the misleading comment in `src/main.ts` about why the reset listener is wired last; verify `npm run build` still succeeds — **0.25h**

## 3. Reset contract

- [x] 3.1 Make the DOM stub in `src/__tests__/shared-state.test.ts` listener-aware — `addEventListener` stores the handler, `dispatchEvent` calls it; verify the existing shared-state specs still pass — **1h**
- [x] 3.2 Add a spec that the reset reaches the panels' listeners: register a handler on a Calculator input, run the reset, and assert the handler ran — the regression test for the synthetic `input` event, which the no-op stub never covered — **1h**
- [x] 3.3 Add a spec that the Calculator panel carries an input for every shared key — the assumption the simplified reset relies on; verify it fails if a shared key has no Calculator input — **0.5h**

## 4. One solve per reset

- [x] 4.1 Debounce the solver call in `initParetoTableListeners()` (`src/pareto-table.ts`) so a burst of Optimize input events produces one solve, and cancel a pending scheduled run when `switchTab('optimize')` solves directly — **1h**
- [x] 4.2 Add `src/__tests__/pareto-table.test.ts`: stub the Optimize container, dispatch a burst of Optimize input events, and assert the solver ran once (the "Calculating optimal solutions…" status is written once) — **1.5h**

## 5. Verification

- [x] 5.1 `npm test` — every spec passes, including the new ones — **0.5h**
- [x] 5.2 `npm run build` — `tsc` and `vite` clean — **0.5h**
- [x] 5.3 `openspec validate harden-input-persistence` — clean — **0.25h**
- [x] 5.4 Confirm the README's "Stored data" section still describes the behaviour (the reset restores the defaults, the tab and values persist); update it only if the wording no longer matches — **0.25h**
- [x] 5.5 Manual browser pass: a reset on the Optimize tab renders the Pareto table once, and a value typed then hidden by switching tabs survives a reload — **0.5h**
- [x] 5.6 Bump the service worker cache name (`homer-v3` → `homer-v4`): the worker is cache-first, so without a bump the precached `index.html` keeps returning users on the previous bundle — **0.25h**

## 6. Review follow-ups

- [x] 6.1 Add `src/__tests__/calculator-ui.test.ts`: drive the real Calculator panel and assert a keystroke reaches the other panels and the store — the write path the whole persistence feature rests on, which no spec covered — **1h**
- [x] 6.2 Remove the listeners the shared-state spec leaves attached to the shared stub elements, so a later spec cannot call a dead module instance's funnel — **0.25h**
- [x] 6.3 Move the DOM stub into `src/__tests__/dom-stub.ts` and share it between the three spec files that each carried their own copy — **0.75h**
- [x] 6.4 Decide on the solver's inner 10 ms deferral — **declined, not applied**: that deferral is what makes the documented "Loading state" ("Calculating optimal solutions...") visible at all, and 10 ms is below one frame. The solve itself takes 2.3 ms for 120 combinations, so the latency is invisible.

## Workflow follow-up

- Archive the change with `openspec archive harden-input-persistence` once the tasks are done and the verification is green.
- Verify the archived result: `openspec/specs/input-persistence/spec.md` carries the reworked flush, reset, and payload requirements.
