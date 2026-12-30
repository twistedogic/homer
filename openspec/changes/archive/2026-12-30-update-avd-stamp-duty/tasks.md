# Tasks

## 1. Stamp duty model

- [x] 1.1 In `src/buy-vs-rent.ts`, replace `stampDutyRate()` and `stampDuty()` with a band table in the uniform `base + rate × (price − lower)` form from design.md and a `stampDuty(price)` that looks up the band and returns `Math.ceil(duty)`; add the comment naming the schedule, its 26 February 2026 effective date, and the gov.hk and IRD source URLs. Verify: `npx tsc --noEmit` is clean and `rg stampDutyRate src packages/cli` returns no hits.
- [x] 1.2 Rewrite the `stamp duty` block in `src/__tests__/buy-vs-rent.test.ts` to assert duty amounts — HKD 3.5M → 100, 6M → 135,000, 8M → 240,000, 12M → 450,000 — plus continuity at HKD 4,323,780 → 64,856 and round-up of a fractional duty; drop the `stampDutyRate` import. Verify: `npm test` passes and the ledger cross-check in the same file is unchanged.
- [x] 1.3 Re-derive the two direction assertions (`puts renting ahead at the default assumptions`, `puts buying ahead with strong appreciation`) against the new duty and update any sign that flips, noting the reason in the test. Verify: `npm test` is green.

## 2. User-visible assumptions

- [x] 2.1 Update the Buy vs Rent paragraph in the `index.html` footer and the README "Assumptions" section to state the progressive AVD scale effective 26 February 2026 (flat HKD 100 up to HKD 4M, progressive bands topping out at 6.5%) and that neither occupancy nor buyer status changes it. Verify: `rg "4\.25%|15% above HKD 6M" index.html README.md` returns no hits, and the 15% Property Tax lines are untouched.
- [x] 2.2 Bump `CACHE_NAME` in `public/sw.js` so returning users are not served the stale bundle. Verify: `rg CACHE_NAME public/sw.js` shows a new value.

## 3. Verification

- [x] 3.1 Run `npm test` and `npm run build`; verify both pass.
- [x] 3.2 Run `openspec validate update-avd-stamp-duty`; verify it reports no errors.

## Workflow follow-up

- Archive the change with `openspec archive update-avd-stamp-duty` once the review requirements are satisfied, then confirm the folded `openspec/specs/buy-vs-rent/spec.md` carries the new stamp-duty requirement.
