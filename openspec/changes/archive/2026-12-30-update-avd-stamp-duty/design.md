# Design

## Context

`src/buy-vs-rent.ts` exports `stampDutyRate(price)` — three flat rates — and `stampDuty(price) = price × stampDutyRate(price)`. `calculateBuyVsRent` calls `stampDuty(vals.price × 1_000_000)` once and adds the duty to the cash the renter keeps, so duty feeds every wealth-gap number. The only other caller of `stampDutyRate` is its own unit test; the CLI does not touch stamp duty. The duty amount is rendered as a metric in `src/buy-vs-rent-ui.ts`, and the old bands are stated in the `index.html` footer and README "Assumptions". See proposal.md for why the schedule is wrong.

Constraints: one model, two surfaces — the schedule belongs in the model, never in a renderer; no new dependency; no new input.

## Goals / Non-Goals

**Goals:**
- Charge the schedule in force since 26 February 2026, including marginal relief, in HKD, rounded up to the nearest dollar.
- Keep the change to one function plus its docs and tests.
- Leave a source and an effective date next to the table so the next Budget update is a one-place edit.

**Non-Goals:**
- Buyer's Stamp Duty, Special Stamp Duty, or any buyer-status input.
- Historical or effective-dated schedules.
- Changing how duty flows through the wealth gap, or any input, shared-state key, or CLI flag.

## Decisions

**1. One band table in a single uniform form.** Every row of the IRD scale is either a flat amount, a percentage of the whole consideration, or a marginal-relief row (`base + rate × excess over a threshold`). All three collapse into `duty = base + rate × (price − lower)`, with `lower = 0` for flat and proportional rows:

| upTo | lower | base | rate |
|---|---|---|---|
| 4,000,000 | 0 | 100 | 0 |
| 4,323,780 | 4,000,000 | 100 | 0.20 |
| 4,500,000 | 0 | 0 | 0.015 |
| 4,935,480 | 4,500,000 | 67,500 | 0.10 |
| 6,000,000 | 0 | 0 | 0.0225 |
| 6,642,860 | 6,000,000 | 135,000 | 0.10 |
| 9,000,000 | 0 | 0 | 0.03 |
| 10,080,000 | 9,000,000 | 270,000 | 0.10 |
| 20,000,000 | 0 | 0 | 0.0375 |
| 21,739,120 | 20,000,000 | 750,000 | 0.10 |
| 100,000,000 | 0 | 0 | 0.0425 |
| 109,574,470 | 100,000,000 | 4,250,000 | 0.30 |
| ∞ | 0 | 0 | 0.065 |

*Rationale:* one lookup, one arithmetic expression, no per-band closures. *Alternative rejected:* a `switch` of lambdas — more code, no extra clarity.

**2. Remove `stampDutyRate`.** Marginal relief means there is no single rate for a price, so the function cannot keep its contract. Its only callers are `stampDuty` and its own tests. *Alternative rejected:* keeping it as an "effective rate" — it would be discontinuous at band edges and would invite misuse.

**3. Keep `stampDuty(price)` as the exported entry point, taking HKD.** The ledger cross-check in `src/__tests__/buy-vs-rent.test.ts` and `calculateBuyVsRent` need no change. The result is rounded with `Math.ceil`, matching IRD's "round up the duty to the nearest $1".

**4. Record the source in the model.** A comment above the table names the schedule, its effective date, and the two URLs read (gov.hk stamp duty rates, IRD AVD FAQ). The table is data, so a future change is an edit, not a rewrite.

**5. Docs restate the scale compactly.** The footer and README get the effective date, the shape of the scale (flat $100 to HKD 4M, then progressive bands topping out at 6.5%), and the statement that neither occupancy nor buyer status changes it. They do not reproduce all thirteen rows — the model is the source of truth.

**6. Tests assert duty amounts, not rates.** Representative prices (3.5M → 100, 6M → 135,000, 8M → 240,000, 12M → 450,000), continuity at a marginal-relief boundary, and round-up.

## Risks / Trade-offs

- **The gap tests may flip direction.** `src/__tests__/buy-vs-rent.test.ts` asserts renting is ahead at the defaults and buying is ahead at 8% appreciation. A far smaller duty moves both. → Re-derive the expectations from the new model rather than preserving the old sign; if a sign flips, the test is updated and the reason noted.
- **The schedule will change again.** → The table is one array with a dated source comment; the README and footer name the effective date so a stale statement is visible.
- **Duty below HKD 4M is now HKD 100**, which looks like a bug to a user who remembers the old bands. → The footer states the scale and its date.
- **Marginal-relief rows mean a naive `rate × price` is wrong at band edges.** → A continuity test at HKD 4,323,780 pins it.

## Migration Plan

No data or API migration: the change ships in the static bundle and the CLI picks it up through the shared model. Bump `CACHE_NAME` in `public/sw.js` so returning users are not served the stale bundle. Rollback is a revert of the commit.

## Open Questions

None. Whether to model SSD or BSD for short holding periods is a separate proposal.
