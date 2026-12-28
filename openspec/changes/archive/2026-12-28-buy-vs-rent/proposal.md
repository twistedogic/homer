# Buy vs Rent View

## Why

Homer answers *"is this rental property a good investment?"* (IRR/NPV), but not the question most HK buyers actually face: *"should I buy this flat instead of renting?"*. Every hand-rolled version of that comparison gets the same things wrong: it ignores stamp duty and selling costs, it ignores what the renter does with the money they don't spend on a mortgage, and it treats the down payment as if it were free. The result is a number people argue about instead of a number they can trust.

## What Changes

- **New "Buy vs Rent" tab** — owner-occupier framing: buy and live in the flat, versus rent an equivalent flat and keep the difference.
- **Monthly cashflow comparison** — monthly ownership cost (mortgage + CAPEX reserve + rates + management fee) versus monthly rent, per year, with the difference highlighted.
- **Wealth gap at the horizon** — net worth of the two paths at `holdingPeriod`, assuming the buyer sells (Homer's existing 7% selling costs) and both sides compound surplus cash at the discount rate.
- **Sensitivity strip** — the gap under appreciation of 0/1/2/3/4/5%, because appreciation dominates the answer.
- **HK purchase costs modelled** — stamp duty (AVD) as a tiered constant (4.25% ≤HK$3M / 7.5% HK$3–6M / 15% >HK$6M), documented in the footer alongside property rates (3% of gross rent) and selling costs.
- **Shared inputs** — the new tab's form participates in the existing `data-shared` sync (4th panel).

## Capabilities

### New Capabilities
- `buy-vs-rent`: owner-occupier buy-versus-rent comparison — monthly cashflow table, wealth gap at the horizon, appreciation sensitivity, and the HK assumptions the comparison rests on.

### Modified Capabilities
- None.

## Impact

- **New files**: `src/buy-vs-rent.ts` (model + constants), `src/buy-vs-rent-ui.ts` (rendering), `src/__tests__/buy-vs-rent.test.ts` (tests).
- **Modified**: `index.html` (4th tab + panel), `src/shared-state.ts` (panel list), `src/main.ts` (init), `index.html` footer text (new assumptions).
- **Unchanged**: `src/calculator.ts`, `src/screening-ui.ts`, `src/pareto-table.ts`, the CLI package, dependencies (none added).

## Non-goals

- **CLI support** — `homer-cli` gains no buy-vs-rent command.
- **Buy-and-let framing** — the comparison is owner-occupier only. Renting the flat out is not modelled here.
- **Mortgage prepayment, rental-occupation leases, or tax-loss carryforwards**.
- **Charts** — output stays in tables (no dependency, house style).
- **Historical or live market data** — every input is user-supplied; appreciation is an assumption, not a forecast.
