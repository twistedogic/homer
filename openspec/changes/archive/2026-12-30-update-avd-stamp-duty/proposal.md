# Proposal

## Why

The Buy vs Rent stamp duty is hardcoded to a schedule that is no longer law. `stampDutyRate()` charges 4.25% up to HKD 3M, 7.5% to HKD 6M and 15% above — the 15% flat rate applied only to instruments executed between 5 November 2016 and 24 October 2023. The schedule in force since 26 February 2026 is a single progressive scale with marginal relief, topping out at 6.5%. At the default HKD 3.5M flat the model charges HKD 262,500 where the duty is HKD 100; at HKD 8M it charges HKD 1,200,000 where the duty is HKD 240,000. That error is large enough to flip the buy-versus-rent verdict, and it biases the tab against buying.

A related misunderstanding is worth closing in the docs: AVD does not depend on whether the buyer occupies the flat, and since 28 February 2024 it has not depended on first-time-buyer status either — one rate table applies to every residential purchase.

## What Changes

- `stampDuty(price)` computes duty from the progressive bands effective 26 February 2026 (Part 1 of Scale 1 / Scale 2), including the marginal-relief rows, rounded up to the nearest HKD 1.
- **BREAKING**: remove the exported `stampDutyRate(price)`. A single flat rate cannot express marginal relief; its only callers are `stampDuty()` and its own unit tests.
- Update the `index.html` footer and the README "Assumptions" section to state the current schedule and that buyer status and occupancy do not change it.
- Update the unit tests that assert the old bands, and the Buy vs Rent spec requirements and scenarios that name the old rates.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `buy-vs-rent`: the stamp-duty requirement changes from three flat bands to the current progressive schedule, and the documented-assumptions requirement changes to match.

## Impact

- `src/buy-vs-rent.ts` — `stampDuty()` rewritten, `stampDutyRate()` removed.
- `src/__tests__/buy-vs-rent.test.ts` — band assertions and the default-duty assertion change; the monthly-ledger cross-check needs no edit because it calls `stampDuty()`.
- `index.html` footer, `README.md` — user-visible assumptions.
- Every wealth gap and the stamp duty metric change value; the direction of the verdict at default inputs may change. No input field, no shared-state key, and no CLI flag changes.

## Non-goals

- Buyer's Stamp Duty (BSD) and Special Stamp Duty (SSD) stay unmodelled.
- No buyer-status or occupancy input. Residential AVD rates are identical for all buyers since 28 February 2024, so such an input would change nothing.
- No historical schedules — the model charges the schedule in force at the time of calculation only.
- The Calculator, Screening and Optimize tabs' 15% Property Tax (a landlord's tax on rental income) is unrelated and stays as is.
