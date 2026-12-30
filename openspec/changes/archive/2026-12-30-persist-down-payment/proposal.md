# Persist the down payment

## Why

The down payment is typed on three panels — Calculator, Screening, Buy vs Rent — and it is one of
the first numbers anyone sets: the loan they can get depends on it. It is also the field a user is
most likely to change and most annoyed to find gone: edit it in the Screening tab, reload, and it
is back to 0.7 while every other number they typed is still there. Half-persisted state is worse
than none — it looks like the app remembered them and did not.

The `persist-inputs` change listed the panel-local fields (`mortgagePeriod`, `downPayment`,
`holdingPeriod`) as an explicit non-goal, so the down payment has never been persisted.

## What Changes

- **Add down payment to the shared inputs** — `SHARED_KEYS` in `src/shared-state.ts` gains
  `downPayment`, so the existing funnel persists it, restores it into every panel that carries it,
  and keeps the three copies in step.
- **Restore it on load** — the stored value lands in the Calculator, Screening, and Buy vs Rent
  down payment inputs. The Optimize panel has no down payment field (the solver sweeps down
  payment percentages), so it is skipped.
- **Cover it with a spec** — a stored down payment comes back into every panel that has one, and
  the stored payload carries it.

## Capabilities

### Modified Capabilities

- `input-persistence`: the shared inputs now include the down payment; mortgage period and holding
  period remain panel-local and unpersisted.

## Impact

- **Modified**: `src/shared-state.ts` (one key), `src/__tests__/shared-state.test.ts` (spec),
  `public/sw.js` (cache name bump).
- **Unchanged**: the finance model, the CLI package, the stored payload shape (`homer-inputs-v1`,
  version 1), dependencies (none added).

## Non-goals

- **Mortgage period and holding period** — still panel-local, still not persisted.
- **A new stored payload shape** — `homer-inputs-v1` version 1 stays as it is; a scenario stored
  before this change has no down payment and restores the documented default.
- **A down payment field on the Optimize panel** — the solver sweeps down payment percentages, so
  there is nothing to persist there.
- **Any change to the finance maths** — persistence moves numbers, it does not change what they mean.
