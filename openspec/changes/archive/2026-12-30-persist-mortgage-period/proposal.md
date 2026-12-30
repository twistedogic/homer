# Persist the mortgage period

## Why

The mortgage period is the same story the down payment was: typed on three panels — Calculator,
Screening, Buy vs Rent — and gone on reload, while every other number the user had set stayed. A
mortgage period of 25 years is not a number anyone wants to retype, and a user who set it once
found it reset to 30 with no way back.

The `persist-inputs` change listed the panel-local fields (`mortgagePeriod`, `downPayment`,
`holdingPeriod`) as an explicit non-goal; the down payment has since been persisted, and the
mortgage period is the same shape.

## What Changes

- **Add the mortgage period to the shared inputs** — `SHARED_KEYS` in `src/shared-state.ts` gains
  `mortgagePeriod`, so the existing funnel persists it, restores it into every panel that carries
  it, and keeps the three copies in step.
- **Restore it on load** — the stored value lands in the Calculator, Screening, and Buy vs Rent
  mortgage period inputs. The Optimize panel has no mortgage period field (the solver sweeps
  mortgage periods), so it is skipped.
- **Cover it with a spec** — a stored mortgage period comes back into every panel that has one.

## Capabilities

### Modified Capabilities

- `input-persistence`: the shared inputs now include the down payment and the mortgage period;
  the holding period remains panel-local and unpersisted.

## Impact

- **Modified**: `src/shared-state.ts` (one key), `src/__tests__/shared-state.test.ts` (spec),
  `public/sw.js` (cache name bump).
- **Unchanged**: the finance model, the CLI package, the stored payload shape (`homer-inputs-v1`,
  version 1), dependencies (none added).

## Non-goals

- **The holding period** — still panel-local, still not persisted.
- **A new stored payload shape** — `homer-inputs-v1` version 1 stays as it is; a scenario stored
  before this change has no mortgage period and restores the documented default.
- **A mortgage period field on the Optimize panel** — the solver sweeps mortgage periods, so there
  is nothing to persist there.
- **Any change to the finance maths** — persistence moves numbers, it does not change what they mean.
