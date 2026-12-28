# Buy vs Rent View — Design

## Context

Homer is a browser-only TypeScript app (Vite + Vitest, no framework, no runtime dependencies) with three tabs sharing a subset of inputs through `src/shared-state.ts`:

| Key | Shared? | Used by |
|---|---|---|
| `price`, `size`, `rentSqft`, `managementFee`, `capex`, `mortgageRate`, `apprecRate`, `rentApprecRate`, `discountRate`, `propertyTaxRate`, `monthsRenters` | yes (`data-shared`) | all tabs |
| `mortgagePeriod`, `downPayment`, `holdingPeriod` | no | per-tab copies |

`src/shared-state.ts` hardcodes three panels (`'calc' | 'opt' | 'scr'`) in three places: the `SharedPanel` type, the `sharedInputs` map type, and the lookup in `initSharedState()` / `syncSharedInput()`.

The existing calculator is a **buy-to-let** model (rental income in, mortgage/tax/CAPEX out, IRR/NPV). The Buy vs Rent view is a different question — **owner-occupier** — so it reuses the shared inputs but not the existing cash-flow engine.

Constraints: no dependencies, no charts (tables only), live recalculation on input, results rendered as HTML strings like the other tabs.

## Goals / Non-Goals

**Goals**
- A monthly cashflow comparison (buy vs rent) and a wealth gap at the horizon that survives scrutiny.
- Model Hong Kong's purchase costs, which the existing calculator ignores.
- Reuse the existing input sync, formatting helpers, and CSS classes.

**Non-Goals**
- CLI support, charts, historical market data, buy-and-let framing, mortgage prepayment modelling.

## Decisions

### D1. Owner-occupier framing, not buy-and-let

Only the owner-occupier framing yields a coherent comparison: both paths deliver the same housing service, so the only difference is *how* it is paid for and *what happens to the money not spent on it*. In a buy-and-let framing the alternative to owning is not "renting" but "not owning", which the existing NPV already answers.

*Alternative rejected*: crediting rental income against ownership costs in the buy path. It compares owning an asset against consuming housing — apples to oranges.

**Consequence**: `managementFee` is a cost the owner pays (building/estate fees, agent) rather than a deduction from rent; `propertyTaxRate` (income tax on rent) and `monthsRenters` (landlord vacancy) do not apply to this view and are excluded from the tab's form.

### D2. Reinvestment rate = the discount rate input

One input, reused. The label in this tab reads **"Discount / reinvestment rate (%)"** and the footer states that surplus cash on both paths compounds at that rate.

*Alternative rejected*: a separate reinvestment input. It is defensible (a discount rate is a hurdle rate, not what your money earns), but it adds an input whose only effect is to shift the gap, and the user can already flex the discount rate to see that.

**Known trade-off**: at the default 7%, the comparison is systematically biased toward renting versus a 3–4% deposit rate. The sensitivity strip exposes this.

### D3. Closed form in the app, brute-force ledger in the test

The gap has a closed form:

```
Gap(T) = [PropVal(T) − Balance(T) − 7%·PropVal(T)] − FV(DP + AVD) + FV(Σ D_m)
```

with `FV(x) = x·(1+s)^T`, `s = discountRate`, `D_m = rent_m − ownCost_m`, and each monthly `D_m` compounded from month `m` to the horizon.

The closed form is only trustworthy if something independent checks it, so the **test file carries a brute-force monthly ledger** (both paths start with cash = down payment + stamp duty; surplus compounded monthly; the buyer sells at the horizon) and asserts the two agree within HKD 0.01.

*Why this matters*: during design, the ledger caught a sign error on the `FV(Σ D_m)` term, a double-counted down payment, and an off-by-one compounding period. Each silently changed the headline result by hundreds of thousands of HKD. The ledger stays in the test suite permanently.

### D4. Timing conventions

- `D_m` is the flow at the **end** of month `m`; it compounds for `T·12 − m` months.
- Initial cash (down payment, stamp duty) compounds for the full `T·12` months.
- `PropVal`, `Balance`, and selling costs are measured at the horizon (no discounting).
- Rent escalates annually (`(1 + rentApprec)^(year−1)`); the mortgage payment is constant until the term ends; CAPEX reserve, management fee, and rates are monthly.

*Alternative rejected*: annual buckets (as the existing calculator uses). A monthly ledger is required for the monthly cashflow view and for the compounding of surplus cash.

### D5. Stamp duty as a tiered constant

```
AVD(price) = price ≤ 3M ? 4.25% : price ≤ 6M ? 7.5% : 15%
```

One line, no input, documented in the footer. A flat 15% would overstate the cost of a HKD 3.5M flat by HKD 262,500 and materially change the verdict.

*Alternative rejected*: an input field. The user chose to keep assumptions in the footer; the bands are stable between budgets and the constant is one line to update.

**Known limitation**: AVD bands change with each Budget; the constant is a snapshot (2024-25 schedule).

### D6. Property rates as a constant

Owner-occupiers pay rates on the property (5% of rateable value historically, ~3% recently). Modelled as 3% of gross annual rent. Small relative to the mortgage (HKD 240/mo against HKD 12,573 at defaults) and the band is unstable, so it is a footer-documented constant rather than an input.

*Alternative rejected*: reusing `propertyTaxRate`. Its semantics are 15% of *net rent* (a landlord's income-tax proxy) — reusing it would silently mislabel the assumption.

### D7. New tab with a full duplicated form

The new tab has its own copy of the inputs (like the other three tabs), participating in `data-shared` sync. `shared-state.ts` grows from three hardcoded panels to a list, so adding a panel is a one-line change rather than a three-place edit:

```ts
const PANEL_PREFIXES = ['', 'opt', 'scr', 'bvr'] as const;   // '' = calculator ids
```

*Alternative rejected*: a read-only summary of the shared values with no inputs of its own. Less code, but the tab would not be editable, breaking the pattern every other tab follows.

### D8. Tables, not charts

Output is HTML tables reusing `.metrics` / `.metric` / `.cashflow-table` from `src/styles/calculator.css`. No new CSS file is expected. The appreciation sensitivity is a six-cell row, not a plotted curve.

### D9. Sell at the horizon

Both paths are converted to cash at the horizon: the buyer sells (Homer's existing 7% selling-cost constant), the renter's compounded savings are already cash. The gap is therefore a like-for-like comparison of net worth.

*Alternative rejected*: mark-to-market without selling — the buyer would be compared against cash.

## Data model

```ts
export interface BuyVsRentValues {
  price: number;          // M HKD
  size: number;           // sq ft
  rentSqft: number;       // HKD/sqft/mo
  managementFee: number;  // HKD/sqft/mo
  capex: number;          // HKD/sqft/10yr
  mortgageRate: number;   // %
  mortgagePeriod: number; // years
  downPayment: number;    // M HKD
  holdingPeriod: number;  // years
  apprecRate: number;     // %
  rentApprecRate: number; // %
  discountRate: number;   // % (also the reinvestment rate)
}

export interface BuyVsRentYear {
  year: number;
  ownCostMonthly: number;
  rentMonthly: number;
  monthlyDelta: number;   // rent − own cost
  cumulativeGap: number;  // HKD, buyer − renter, at end of year
}

export interface BuyVsRentResult {
  years: BuyVsRentYear[];
  gapAtHorizon: number;          // HKD, buyer − renter
  gapAtHorizonPositive: boolean; // true = buying ahead
  monthlyDeltaAtHorizon: number;
  stampDuty: number;
  sensitivity: { apprecRate: number; gap: number }[]; // 0..5%
}
```

## Monthly model

```
ownCost_m = (m ≤ 12·mortgagePeriod ? mortgagePayment : 0)
          + capex·size/10/12
          + (size·rentSqft·(1+rentApprec)^(year−1))·12·0.03/12
          + managementFee·size

rent_m    = size·rentSqft·(1+rentApprec)^(year−1)      // 12 months, no vacancy

D_m       = rent_m − ownCost_m

Gap(y)    = [PropVal(y) − Balance(y) − 0.07·PropVal(y)]
          − (DP + AVD)·(1+s)^y
          + Σ_{m≤12y} D_m·(1+s)^(12y−m)
```

`PropVal(y) = price·(1+apprec)^y`; `Balance(y)` uses the existing amortisation helper; `s` is the monthly reinvestment factor `(1+discountRate)^(1/12) − 1`.

### Worked example (defaults: 3.5M, 200 sqft, HKD 40/sqft, 3.5%/30y, DP 0.7M, 10y, apprec 3%, rent 2%, capex 300, mgmt 5, discount 7%)

```
Year | Own /mo | Rent /mo |  Δ/mo  | Cumulative gap
   1 |  14,313 |   8,000 | −6,313 | −0.502M
   5 |  14,333 |   8,659 | −5,674 | −0.517M
  10 |  14,360 |   9,561 | −4,799 | −0.657M
```

At these defaults renting is ahead by HKD 657k over ten years: the property appreciates at 3% while surplus cash compounds at 7%, and the buyer additionally pays stamp duty, 7% selling costs, and HKD 1,000/mo of management fee. Break-even appreciation is 4.45%.

## UI

```
┌─ Buy vs Rent ────────────────────────────────────────────────────────────┐
│ Property   Price 3.5 · Size 200 · Rent 40 · Mgmt fee 5 · CAPEX 300         │
│ Financing  Rate 3.5 · Period 30 · Down payment 0.7 · Discount/reinvest 7  │
│ Horizon    Holding period 10 · Apprec 3 · Rent apprec 2                   │
├────────────────────────────────────────────────────────────────────────────┤
│ WEALTH GAP AT YEAR 10      MONTHLY Δ AT YEAR 10      BREAK-EVEN APPREC    │
│ −HKD 657,000               −4,799 /mo                 4.45%                │
│ renting ahead ▲            renting costs less per mo                      │
├────────────────────────────────────────────────────────────────────────────┤
│ Sensitivity — gap at 0/1/2/3/4/5% appreciation:  −1.78M −1.44M −1.06M      │
│                                          −0.66M −0.21M +0.27M               │
├────────────────────────────────────────────────────────────────────────────┤
│ Year │ Own /mo │ Rent /mo │ Δ/mo │ Cumulative gap                         │
│  …                                                                       │
└────────────────────────────────────────────────────────────────────────────┘
```

## Risks / Trade-offs

- **Wrong-by-a-sign in the gap formula** → the brute-force ledger test in D3, kept permanently.
- **One input drives two assumptions** (discount = reinvestment) → explicit tab label, footer statement, and the sensitivity strip.
- **Stamp duty bands go stale** → one constant to update; footer states the bands.
- **Appreciation dominates and is unknowable** → the sensitivity strip is the headline, not the point estimate.
- **Ownership costs are understated** (insurance, government rent, major repairs beyond the CAPEX reserve) → stated in the footer as exclusions, consistent with the existing footer's disclaimers.
- **Reinvesting surplus cash at a fixed rate is optimistic in both directions** (no volatility) → stated in the footer.
- **Management fee semantics** (owner-occupier may not pay it; may be paid by the tenant) → it is an input on the tab, so the user can set it to zero; the footer states the assumption.

## Migration Plan

No data migration. New tab, new module; `shared-state.ts` change is backwards compatible (the panel list is extended, existing panels unchanged). Rollback = delete the new files and revert the panel list.

## Open Questions

- Should the footer also list "insurance, government rent, and major repairs not modelled" for this tab, mirroring the existing disclaimer style? (Assumed yes.)
- Should the break-even appreciation be solved numerically (binary search) or read off the sensitivity strip? (Assumed: read off the strip — one less computation and one less thing to get wrong.)
