# Persistent Inputs — Tasks

## 1. Store module

- [x] 1.1 Create `src/input-store.ts`: `STORAGE_KEY = 'homer-inputs-v1'`, the `PersistedInputs` type (`version: 1`, `values`, `tab`), and `loadPersisted()` that returns `null` for a missing key, invalid JSON, or an unsupported version — **1h**
- [x] 1.2 Add the in-memory snapshot with `seedStore(values)`, `setValue(key, value)`, and `setTab(tab)`, plus a 300 ms debounce that writes the whole snapshot to `localStorage` — **1h**
- [x] 1.3 Add `flushStore()` (writes immediately when a write is pending) and wire `window.addEventListener('pagehide', flushStore)` — **0.5h**

## 2. Shared state

- [x] 2.1 In `initSharedState()` (`src/shared-state.ts`), read the store, write each restored value into every panel's input that carries that key, and seed `sharedState` from the DOM exactly as today — **1h**
- [x] 2.2 Seed the store's snapshot with the restored (or default) values so the persisted payload is always a complete scenario — **0.5h**
- [x] 2.3 Call `setValue(key, value)` from `syncSharedInput()` so edits in all four panels persist through the one funnel — **0.5h**

## 3. Active tab

- [x] 3.1 Persist the active tab on every `switchTab` call in `src/tabs.ts` — **0.5h**
- [x] 3.2 Restore the active tab in `initTabs()`, falling back to `calculator`, and re-run the Pareto solver when the restored tab is `optimize` — **1h**

## 4. Reset control

- [x] 4.1 Add the "Reset inputs" button to the header in `index.html` and style it in `src/styles/base.css` — **0.5h**
- [x] 4.2 Implement the reset: write `defaultValue` back into every input of every panel and dispatch an `input` event on each so the panels recalculate and re-sync — **1.5h**
- [x] 4.3 Confirm the reset leaves the active tab unchanged and the persisted values return to the documented defaults — **0.5h**

## 5. Tests

- [x] 5.1 Create `src/__tests__/input-store.test.ts` with a mocked `localStorage`: a missing key, invalid JSON, and an unsupported version each yield `null`; a valid payload round-trips — **1h**
- [x] 5.2 Assert the debounce: two `setValue` calls in the same tick produce a single write after the delay, and `flushStore()` writes immediately — **1h**
- [x] 5.3 Extend `src/__tests__/shared-state.test.ts`: a restored value lands in all four panels' inputs and seeds `sharedState` — **1h**
- [x] 5.4 Assert the reset path returns every input to its `defaultValue` — **1h**

## 6. Documentation and verification

- [x] 6.1 Update `README.md` to state that inputs and the active tab persist across reloads, and how to reset them — **0.5h**
- [x] 6.2 Run `npm run test` — all specs pass — **0.5h**
- [x] 6.3 Run `npm run build` (tsc + vite) with no type errors — **0.5h**
- [x] 6.4 Run `openspec validate persist-inputs` — clean — **0.5h**
