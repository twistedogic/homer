# Persist the mortgage period — Tasks

## 1. Implementation

- [x] 1.1 Add `mortgagePeriod` to `SHARED_KEYS` in `src/shared-state.ts` so the shared funnel
      persists it and the restore writes it into every panel that carries the key — **0.25h**

## 2. Tests

- [x] 2.1 In `src/__tests__/shared-state.test.ts`: add the mortgage period to the DOM stub
      (Calculator, Screening, and Buy vs Rent), skip the Optimize stub for the two fields the
      Optimize panel does not have, and assert a stored mortgage period is restored into all three
      panels and lands in the written payload — **0.75h**

## 3. Specification and docs

- [x] 3.1 Update `openspec/specs/input-persistence/spec.md` through this change's delta: the shared
      inputs are now 13, and only the holding period stays panel-local — **0.5h**
- [x] 3.2 Confirm the README "Stored data" section still matches the behaviour (it names no field
      list, so it stays as it is) — **0.25h**

## 4. Release

- [x] 4.1 Bump the service worker cache name (`homer-v6` → `homer-v7`): the worker is cache-first,
      so without a bump the precached `index.html` keeps returning users on the previous bundle —
      **0.25h**

## 5. Verification

- [x] 5.1 `npm test` — every spec passes — **0.25h**
- [x] 5.2 `npm run build` — `tsc` and `vite` clean — **0.25h**
- [x] 5.3 `openspec validate persist-mortgage-period` — clean — **0.25h**
- [x] 5.4 Archive the change with `openspec archive persist-mortgage-period` — **0.25h**
