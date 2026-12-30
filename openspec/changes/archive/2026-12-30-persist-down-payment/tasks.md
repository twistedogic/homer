# Persist the down payment — Tasks

## 1. Implementation

- [x] 1.1 Add `downPayment` to `SHARED_KEYS` in `src/shared-state.ts` so the shared funnel persists
      it and the restore writes it into every panel that carries the key — **0.25h**

## 2. Tests

- [x] 2.1 In `src/__tests__/shared-state.test.ts`: add the down payment to the DOM stub (Calculator,
      Screening, and Buy vs Rent) and assert a stored down payment is restored into all three, and
      that it lands in the written payload — **0.75h**

## 3. Specification and docs

- [x] 3.1 Update `openspec/specs/input-persistence/spec.md` through this change's delta: the shared
      inputs are now 12, and only mortgage period and holding period stay panel-local — **0.5h**
- [x] 3.2 Confirm the README "Stored data" section still matches the behaviour (it names no field
      list, so it stays as it is) — **0.25h**

## 4. Release

- [x] 4.1 Bump the service worker cache name (`homer-v5` → `homer-v6`): the worker is cache-first,
      so without a bump the precached `index.html` keeps returning users on the previous bundle —
      **0.25h**

## 5. Verification

- [x] 5.1 `npm test` — every spec passes — **0.25h**
- [x] 5.2 `npm run build` — `tsc` and `vite` clean — **0.25h**
- [x] 5.3 `openspec validate persist-down-payment` — clean — **0.25h**
- [x] 5.4 Archive the change with `openspec archive persist-down-payment` — **0.25h**
