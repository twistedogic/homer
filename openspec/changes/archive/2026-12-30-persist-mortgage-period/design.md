# Design

## Context

`src/shared-state.ts` holds `SHARED_KEYS` — the list of inputs that sync across the four panels.
That list is also the list the store persists: `syncSharedInput(key, panel)` writes the value
through `setValue`, and `initSharedState()` restores the stored value into every panel that
carries the key. One list, one write path, one restore path.

The mortgage period is on three of the four panels (`mortgagePeriod`, `scr-mortgagePeriod`,
`bvr-mortgagePeriod`); the Optimize panel has none, because the Pareto solver sweeps mortgage
periods instead of taking one. The `persist-down-payment` change already made the down payment a
shared key — this change repeats that for the mortgage period.

## Goals / Non-Goals

**Goals:**
- The mortgage period survives a reload.
- One persistence mechanism, not a second one for panel-local fields.

**Non-Goals:**
- Persisting the holding period.
- A mortgage period input on the Optimize panel.
- Changing the stored payload shape or the storage key.

## Decisions

### The mortgage period becomes a shared key

`SHARED_KEYS` gains `mortgagePeriod`. Everything else follows from the existing machinery: the
funnel persists it, the restore writes it into every panel that has the input, the reset
re-persists the default, and the three copies stay in step.

The Optimize panel has no `opt-mortgagePeriod` input, and the machinery already tolerates a shared
key that a panel lacks — `monthsRenters` and `propertyTaxRate` are missing from the Buy vs Rent
panel today. `getPanelInput` returns `null` for a missing element, the restore skips it, and
`initParetoTableListeners` wires no listener for it.

### The side effect: the three copies now sync

Making the mortgage period shared means typing it in one panel updates the other two. That is a
behaviour change beyond persistence, and it is the right one: the three fields hold the same
number with the same meaning (years), and today they can disagree with no way to see it. The
Optimize panel still has no mortgage period, so it is unaffected.

### The spec stub mirrors the markup

The DOM stub in `src/__tests__/shared-state.test.ts` creates an `opt-*` element for every shared
key. The Optimize panel has no down payment and no mortgage period field, so the stub now skips
those two — a stub that invents an element the markup does not have would let a spec pass on
behaviour the browser never shows.

### The stored payload keeps its shape

`homer-inputs-v1` stays at version 1. A scenario stored before this change carries no
`mortgagePeriod` key, so the restore leaves the field on its markup default — the same lenient
restore the other shared keys already have.

## Risks / Trade-offs

- **The three panels now agree on the mortgage period** → a user who deliberately set different
  mortgage periods per panel loses that. The fields were copies of one number.
- **A stored scenario without a mortgage period** → the field keeps its default. No migration needed.

## Open Questions

None.
