# Homer — agent guide

Homer is a browser-based Hong Kong residential property calculator: IRR/NPV for a rental
investment, screening thresholds, a Pareto optimiser, and a buy-vs-rent comparison. Two
**surfaces** ship it — a static PWA and a CLI — over one shared model.

## The one invariant

**One model, two surfaces.** Every piece of finance maths lives in `src/calculator.ts`,
`src/buy-vs-rent.ts`, `src/pareto-solver.ts`, or `src/threshold-config.ts`. The CLI imports
those modules directly (`packages/cli/src/index.ts` → `../../../src/calculator`); it never
copies a formula. A maths change lands in the model and both surfaces pick it up — a second
implementation is a bug waiting to happen.

## Stack

- TypeScript + Vite 8 + Vitest 4. `tsconfig.json` is `strict: false`, `noEmit: true`.
- The web app has **zero runtime dependencies** — plain DOM, plain CSS, no framework. The only
  dependency in `package.json` is `commander`, used by the CLI.
- CSS lives in `src/styles/*.css` and is imported from `src/main.ts` (no separate CSS build).
- Output is a static bundle deployed to GitHub Pages under the path prefix `/homer/`
  (`base` in `vite.config.ts`).

## Commands

| Command | Purpose |
|---|---|
| `npm test` | Vitest — picks up `src/__tests__/` **and** `packages/cli/test/` |
| `npm run test:watch` | Same, watching |
| `npm run build` | `tsc && vite build` → `dist/` |
| `npm run dev` | Dev server — serves at `http://localhost:5173/homer/`, prefix included |
| `npm run prepare` | Rebuilds the CLI bundle `packages/cli/bin/homer-cli.cjs` |

`npm run prepare` also runs automatically on `npm install`. Re-run it after touching the CLI
or the model — the committed `.cjs` bundle is the published `npx` artefact.

Gotcha: `packages/cli/package.json` carries a stale `"test": "bun test"` script and bun is
not installed here. Root `npm test` covers the CLI specs.

## Layout

```
src/<name>.ts        model — pure calculation, no DOM
src/<name>-ui.ts     renderer — reads inputs, calls the model, writes innerHTML
src/styles/          plain CSS, imported by src/main.ts
src/__tests__/       Vitest specs (models and DOM-stubbed renderers)
packages/cli/        commander CLI; imports models from src/
index.html           every panel and input element; the only markup file
public/              PWA assets (manifest, sw.js, icons) copied verbatim into dist/
openspec/            spec-driven change workflow (see below)
skills/homer-cli/    user-facing CLI flag reference
```

## Conventions the code follows

**Model / renderer split.** `foo.ts` holds pure maths and exports plain functions and
interfaces. `foo-ui.ts` owns every DOM touch: `document.getElementById`, event listeners,
`innerHTML`. Models stay importable from Node, which is what lets the CLI and the test suite
share them.

**Shared inputs.** `SHARED_KEYS` in `src/shared-state.ts` is the single list of inputs that
sync across tabs. The Calculator tab's ids are unprefixed; every other panel prefixes its
ids (`opt-`, `scr-`, `bvr-`). Adding a synced input means adding it to `SHARED_KEYS` and
giving it the prefixed id in each panel.

**Validation.** Shared field rules live in `src/validation.ts` (`commonRules`); a panel's own
extra rules stay in that panel's `-ui.ts`. A rule is `true` when the value is acceptable, so
NaN fails every rule it appears in.

**Formatting.** `src/formatting.ts` owns currency (`formatCurrency` → `HKD 1,234`) and
percent (`formatPercent`). Route numbers through it rather than inlining `toLocaleString`.

**Assumptions as constants.** Tax rates, selling costs, and stamp-duty bands are named
constants (`SELLING_COST_PCT`, `PROPERTY_RATES_PCT`, the AVD band function in
`src/buy-vs-rent.ts`). Change the constant; the README "Assumptions" section and the
`index.html` footer state the same numbers to users — update them together or they drift.

**Tests without a DOM library.** Vitest runs in the `node` environment and there is no
jsdom. Renderer specs stub `globalThis.document` by hand — copy the pattern in
`src/__tests__/buy-vs-rent-ui.test.ts`.

**Init order.** `src/main.ts` calls `initSharedState()` before the panel initialisers,
because the panels read shared values during init.

## Workflow: spec-first changes

The repo runs OpenSpec. A change lives in `openspec/changes/<name>/` with `proposal.md`,
`design.md`, `tasks.md`, and `specs/<capability>/spec.md`.

1. `openspec list` — see active changes; `openspec validate <name>` — check an artifact set.
2. Implement against the change's tasks.
3. `openspec archive <name>` when the tasks are done — it moves the folder to
   `openspec/changes/archive/<date>-<name>/` and folds the specs into
   `openspec/specs/<capability>/spec.md`.

`openspec/config.yaml` carries the project context and artifact rules (proposals under 500
words with a Non-goals section, tasks chunked to ≤ 2h). The `openspec-propose`,
`openspec-apply-change`, and `openspec-archive-change` skills drive each step.

Scope judgement: a typo, a one-line fix, or a README edit needs no change folder — make it
and say so. A new tab, a new metric, or a changed formula does.

**A change is complete when** `npm test` and `npm run build` both pass, `openspec validate
<name>` is clean, and the user-visible docs (README, `index.html` footer) match the new
behaviour.

## Commits

Conventional commits: `feat(scope):`, `fix:`, `build:`, `docs:`, `refactor:`, `test:`.
Scope is the tab or area (`feat(screening):`, `fix(ci):`).

## Deploy

`.github/workflows/` builds `dist/` on push to `main` and publishes it to GitHub Pages.
Nothing to run by hand, and `dist/` stays untracked.

The `/homer/` prefix is hardcoded in `base`, in the manifest link, and in the service worker
registration (`src/pwa.ts` → `/homer/sw.js`). Any new absolute URL needs that prefix too.

The service worker is cache-first, so returning users can hold a stale bundle. Bump
`CACHE_NAME` in `public/sw.js` when a release must reach them.

## Reference

- `skills/homer-cli/SKILL.md` — CLI flags, presets, and output format
- `README.md` — features and the user-facing assumptions
- `openspec/specs/` — capability specs: what each part of the app must do
