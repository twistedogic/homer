## Context

Homer's inputs live only in the DOM. `index.html` hardcodes a default value on every one of the 49 inputs across the four panels (Calculator, Screening, Optimize, Buy vs Rent); nothing reads them back after a reload.

The codebase already has the two pieces this change needs:

- **`syncSharedInput(key, sourcePanel)`** in `src/shared-state.ts` is the single funnel for the 11 shared keys — `calculator-ui.ts`, `screening-ui.ts`, `pareto-table.ts`, and `buy-vs-rent-ui.ts` all call it on every keystroke, and it mirrors the value into the other panels' inputs.
- **`initSharedState()`** is called first in `src/main.ts`, before any panel initialiser, and already owns the panel → element map (`calc` unprefixed, `opt-`, `scr-`, `bvr-`).

`src/threshold-config.ts` is the precedent for localStorage in this repo: a versioned key (`homer-thresholds-v1`), a `version` field, and corrupt-JSON-safe load that falls back to defaults.

## Goals / Non-Goals

**Goals:**
- The 11 shared values and the active tab survive a reload.
- One write path, not one per panel.
- A way back to the defaults without hand-editing 49 fields.
- No new dependency, no new maths, no change to what any number means.

**Non-Goals:**
- Persisting the three panel-local keys (`mortgagePeriod`, `downPayment`, `holdingPeriod`).
- Named scenarios, shareable URLs, cross-device sync.
- Moving the screening thresholds (already persisted under `homer-thresholds-v1`).

## Decisions

### One write path: `syncSharedInput`

All four panels already call `syncSharedInput(key, panel)` for the shared keys, and the function already knows the new value and the source panel. Adding the save call there covers Calculator, Screening, Optimize, and Buy vs Rent with a single line.

Alternative considered: a `persist` listener per panel (4 panels × 11 keys = 44 call sites). Rejected — it duplicates the funnel that already exists.

### Restore inside `initSharedState()`

`main.ts` calls `initSharedState()` before the panel initialisers, so restoring there means each panel's `init` renders with the persisted numbers and no panel needs to know persistence exists. `initSharedState()` already holds the panel → element map, so it can write a restored value into every panel's input for that key.

Alternative considered: restore in `main.ts` before calling `initSharedState()`. Rejected — it would need a second traversal of the same panel map, and `initSharedState()` would then re-read the DOM it had just written.

### Debounce 300 ms, flush on `pagehide`

`localStorage.setItem` is synchronous; writing on every keystroke means ~30 writes per second while a price is typed. 300 ms makes typing smooth and costs at most 300 ms of staleness. `pagehide` (fires on tab close, navigation, and bfcache entry) flushes a pending write, so the last keystroke before closing the tab is not lost.

Alternative considered: write on every keystroke (simplest, but janky while typing). Alternative considered: write on `change`/`blur` (loses the value when the user closes the tab while a field is still focused).

### Lenient restore

A stored value is restored when it is a finite number. Anything else — missing, `NaN`, a string, `null` — is ignored and the field keeps its HTML default.

Range rules stay where they already are: `src/validation.ts` `commonRules`, plus the panel-local `monthsRenters` and `propertyTaxRate` rules in `calculator-ui.ts` / `screening-ui.ts`. There is exactly one copy of "what is acceptable", and no drift. A stored value that violates a range rule is restored and flagged red by the panel's own live validation — the user sees their own bad number rather than a silently substituted default.

Alternative considered: drop out-of-range values at restore time (no red fields after a reload, but the rules would have to be duplicated into the store module and could drift from the panels).

### Soft reset: `defaultValue` + synthetic `input` events

`HTMLInputElement.defaultValue` *is* the `value=` attribute from `index.html`, so "reset to defaults" needs no second copy of the defaults: write `el.defaultValue` back into every input of every panel, then dispatch an `input` event on each. The panels' existing listeners recalculate, the shared funnel re-syncs, and the debounced save re-persists the defaults — the same visible state as an empty store. No panel needs a new exported reset function, and the active tab is untouched.

Alternative considered: clear the store and call `location.reload()` (two lines, but a visible flash, a re-run of the Pareto solver, and untestable without a browser). Alternative considered: export a `resetInputs()` from each of the four `*-ui.ts` files (four new exports plus a coordinator, and each panel would have to know the other panels' field ids).

### The stored payload is a complete snapshot

The persisted state always carries all 11 shared values plus the active tab, so it reads as one whole scenario rather than a diff. `initSharedState()` seeds the in-memory snapshot with the restored (or default) values; each `syncSharedInput` updates one key; each tab switch updates the tab.

### Data shape

```
localStorage['homer-inputs-v1'] = {
  "version": 1,
  "values": { "price": 4.2, "size": 210, "rentSqft": 40, ... 11 keys ... },
  "tab": "screening"
}
```

### Module API

```ts
// src/input-store.ts — localStorage only, no DOM
export interface PersistedInputs {
  version: 1;
  values: Partial<Record<SharedKey, number>>;
  tab: string;
}

export function loadPersisted(): PersistedInputs | null;   // null if missing / corrupt / wrong version
export function seedStore(values: Partial<Record<SharedKey, number>>): void;
export function setValue(key: SharedKey, value: number): void;
export function setTab(tab: string): void;
export function flushStore(): void;                        // write now if a write is pending
```

Call sites:

```
  keystroke → syncSharedInput(key, panel) → setValue(key, v) ─┐
  tab click → switchTab(name)              → setTab(name)   ─┤→ 300 ms → localStorage
  pagehide                                 → flushStore()  ─┘

  load → initSharedState() → loadPersisted() → write into all panels → seedStore()
       → initTabs() → switchTab(stored.tab ?? 'calculator')
```

## Risks / Trade-offs

- **Two Homer tabs open at once**: both write the same key; last writer wins. Accepted — no locking for a single-user local tool.
- **iOS Safari evicting localStorage** after ~7 days of non-use (ITP): the app falls back to defaults, which is today's behaviour anyway.
- **Stale bundle vs newer stored shape**: the service worker is cache-first, so a returning user may run an old bundle against a newer stored state. The `version` field covers this — an unknown version is ignored and the defaults are used.
- **localStorage is per-origin**: the `/homer/` path prefix keeps the GitHub Pages origin stable, so the state follows the user across visits.

## Migration Plan

None. First release with this feature writes `homer-inputs-v1` fresh; a missing key is the same as the defaults. A future change that needs a different shape bumps `version` to 2, and the old state is then ignored.

## Open Questions

None — resolved during exploration: 11 shared keys only, debounced writes with a `pagehide` flush, a soft reset in the header, the active tab persisted, one stored scenario ("the last thing typed").
