# Design

## Context

`src/shared-state.ts` holds `SHARED_KEYS` — the list of inputs that sync across the four panels.
That list is also the list the store persists: `syncSharedInput(key, panel)` writes the value
through `setValue`, and `initSharedState()` restores the stored value into every panel that
carries the key. One list, one write path, one restore path.

The down payment is on three of the four panels (`downPayment`, `scr-downPayment`,
`bvr-downPayment`); the Optimize panel has none, because the Pareto solver sweeps down payment
percentages instead of taking one. It was left out of `SHARED_KEYS` when the panels were built,
and the `persist-inputs` change inherited that as an explicit non-goal.

## Goals / Non-Goals

**Goals:**
- The down payment survives a reload.
- One persistence mechanism, not a second one for panel-local fields.

**Non-Goals:**
- Persisting mortgage period or holding period.
- A down payment input on the Optimize panel.
- Changing the stored payload shape or the storage key.

## Decisions

### Down payment becomes a shared key

`SHARED_KEYS` gains `downPayment`. Everything else follows from the existing machinery: the
funnel persists it, the restore writes it into every panel that has the input, the reset
re-persists the default, and the three copies stay in step.

The Optimize panel has no `opt-downPayment` input, and the machinery already tolerates a shared key
that a panel lacks — `monthsRenters` and `propertyTaxRate` are missing from the Buy vs Rent panel
today. `getPanelInput` returns `null` for a missing element, the restore skips it, and
`initParetoTableListeners` wires no listener for it. Down payment behaves the same way.

Alternative considered: a second, panel-local persistence path — a new key set in the store, a
restore path for fields that are not shared, and a write hook in each of the three panels.
Rejected — it doubles the persistence machinery for one field, and the three copies of the same
number would then drift apart: the Calculator would remember a down payment the Screening tab no
longer shows.

### The side effect: the three copies now sync

Making down payment shared means typing it in one panel updates the other two. That is a
behaviour change beyond persistence, and it is the right one: the three fields hold the same
number with the same meaning (millions HKD), and today they can disagree with no way to see it.
The consequence worth stating: the Optimize panel still has no down payment, so it is unaffected.

### The stored payload keeps its shape

`homer-inputs-v1` stays at version 1. A scenario stored before this change carries no
`downPayment` key, so the restore leaves the field on its markup default — the same lenient
restore the other shared keys already have.

## Risks / Trade-offs

- **The three panels now agree on the down payment** → a user who deliberately set different down
  payments per panel loses that. The fields were copies of one number; nothing documented a
  per-panel down payment.
- **A stored scenario without a down payment** → the field keeps its default. No migration needed.

## Open Questions

None.
