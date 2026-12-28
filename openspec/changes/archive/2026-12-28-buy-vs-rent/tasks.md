# Buy vs Rent View — Tasks

## 1. Model

- [x] 1.1 Create `src/buy-vs-rent.ts` with the value/result types (`BuyVsRentValues`, `BuyVsRentYear`, `BuyVsRentResult`) and the constants: `AVD` band function (4.25% / 7.5% / 15%), `PROPERTY_RATES_PCT = 3`, `SELLING_COST_PCT = 7` — **1h**
- [x] 1.2 Implement the monthly cost helpers: `ownershipCost(month, vals)` (mortgage while the term runs + CAPEX reserve + rates + management fee) and `rentCost(month, vals)` (12 months, annual escalation) — **1.5h**
- [x] 1.3 Implement the closed-form gap: `calculateBuyVsRent(vals)` returning the per-year rows (own/mo, rent/mo, Δ/mo, cumulative gap), the horizon gap, the monthly delta at the horizon, the stamp duty, and the 0–5% appreciation sensitivity — **2h**
- [x] 1.4 Reuse `calculateMortgagePayment` and `calculateRemainingBalance` from `src/calculator.ts` rather than duplicating the amortisation maths — **0.5h**

## 2. Tests

- [x] 2.1 Write the brute-force monthly ledger in `src/__tests__/buy-vs-rent.test.ts` (both paths start with cash = down payment + stamp duty, surplus compounded monthly, buyer sells at the horizon) — **1.5h**
- [x] 2.2 Assert the ledger and the closed form agree within HKD 0.01 at the horizon and at every year boundary — **1h**
- [x] 2.3 Add unit tests for the AVD bands (2.5M → 4.25%, 3.5M → 7.5%, 8M → 15%), the rent side ignoring vacancy, the mortgage stopping at the end of the term, and the sign of the gap (renting ahead at defaults) — **1.5h**

## 3. Shared state

- [x] 3.1 Replace the hardcoded panel list in `src/shared-state.ts` with `PANEL_PREFIXES = ['', 'opt', 'scr', 'bvr']` so init and sync iterate instead of repeating three cases — **1h**
- [x] 3.2 Confirm the existing Calculator / Screening / Optimize tabs still sync (no behaviour change) — covered by `src/__tests__/shared-state.test.ts` — **0.5h**

## 4. UI

- [x] 4.1 Add the "Buy vs Rent" tab button and panel to `index.html`, with the twelve inputs (`price`, `size`, `rentSqft`, `managementFee`, `capex`, `mortgageRate`, `mortgagePeriod`, `downPayment`, `holdingPeriod`, `apprecRate`, `rentApprecRate`, `discountRate`), the shared ones carrying `data-shared` — **1.5h**
- [x] 4.2 Create `src/buy-vs-rent-ui.ts`: read inputs, validate them the same way as the Calculator tab, and render the metrics (wealth gap at horizon, monthly delta at horizon), the appreciation sensitivity strip, and the per-year cashflow table — **2h**
- [x] 4.3 Render the yearly table with the existing `.metrics` / `.metric` / `.cashflow-table` classes so no new CSS is needed — **1h**
- [x] 4.4 Label the discount rate field "Discount / reinvestment rate (%)" and show the sign of the gap with an explicit "buying ahead" / "renting ahead" line — **0.5h**
- [x] 4.5 Wire the new tab into `src/main.ts` and confirm live recalculation on input
- [x] 4.6 Add `src/__tests__/buy-vs-rent-ui.test.ts` (DOM stub, no new dependency) covering the rendered metrics, the sensitivity strip, live recalculation, and invalid input withholding results — **0.5h**

## 5. Documentation

- [x] 5.1 Extend the page footer with the Buy vs Rent assumptions: the three stamp duty bands, property rates of 3% of gross rent, 7% selling costs, surplus cash compounded at the discount rate, and the exclusions (insurance, government rent, major repairs beyond the CAPEX reserve) — **0.5h**
- [x] 5.2 Update `README.md` to mention the Buy vs Rent tab and its framing — **0.5h**

## 6. Verification

- [x] 6.1 Run `npm run test` — all tests pass, including the ledger cross-check — **0.5h**
- [x] 6.2 Run `npm run build` (tsc + vite) with no type errors — **0.5h**
- [x] 6.3 Verify in the browser: tab renders, inputs sync with the Calculator tab, the sensitivity strip updates live, and an invalid input withholds the results (exercised via the DOM-stub UI test; no browser available in this environment) — **1h**
