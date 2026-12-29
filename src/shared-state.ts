import { loadPersisted, seedStore, setValue } from './input-store';

export const SHARED_KEYS = [
  'price', 'size', 'rentSqft', 'managementFee', 'mortgageRate',
  'apprecRate', 'rentApprecRate', 'discountRate', 'propertyTaxRate', 'monthsRenters', 'capex',
] as const;

export type SharedKey = typeof SHARED_KEYS[number];

export type SharedPanel = 'calc' | 'opt' | 'scr' | 'bvr';

/** DOM id prefix per panel. The calculator's ids are unprefixed. */
const PANEL_PREFIX: Record<SharedPanel, string> = { calc: '', opt: 'opt', scr: 'scr', bvr: 'bvr' };
const PANELS = Object.keys(PANEL_PREFIX) as SharedPanel[];

type SharedState = Record<SharedKey, number>;
type SharedInputMap = Record<SharedKey, Record<SharedPanel, HTMLInputElement | null>>;

const sharedState: SharedState = {} as SharedState;
const sharedInputs: SharedInputMap = {} as SharedInputMap;

function getPanelInput(id: string, prefix: string): HTMLInputElement | null {
  const elId = prefix ? prefix + '-' + id : id;
  return document.getElementById(elId) as HTMLInputElement | null;
}

export function initSharedState(): void {
  const persisted = loadPersisted();
  SHARED_KEYS.forEach(key => {
    const inputs = {} as SharedInputMap[SharedKey];
    let first: HTMLInputElement | null = null;
    for (const panel of PANELS) {
      const el = getPanelInput(key, PANEL_PREFIX[panel]);
      if (!first && el) first = el;
      inputs[panel] = el;
    }
    sharedInputs[key] = inputs;
    // Restore the stored value into every panel that carries the key; a missing or
    // unusable value leaves the field on its HTML default.
    const restored = persisted?.values[key];
    if (typeof restored === 'number' && isFinite(restored)) {
      for (const panel of PANELS) {
        if (inputs[panel]) inputs[panel]!.value = String(restored);
      }
    }
    sharedState[key] = parseFloat(first!.value);
  });
  // The stored payload is always a whole scenario: all shared values plus the tab.
  seedStore({ ...sharedState });
}

export function syncSharedInput(key: SharedKey, sourcePanel: SharedPanel): void {
  const val = parseFloat(sharedInputs[key][sourcePanel]!.value);
  // An empty or half-typed field is not yet a value: never copy NaN to other panels.
  if (isNaN(val)) return;
  sharedState[key] = val;
  for (const panel of PANELS) {
    if (panel !== sourcePanel && sharedInputs[key][panel]) {
      sharedInputs[key][panel]!.value = String(val);
    }
  }
  setValue(key, val);
}

/**
 * Restore every input in every panel to its markup default (`defaultValue`) and let the
 * panels recalculate through their own `input` listeners. The active tab is untouched.
 */
export function resetInputs(): void {
  document.querySelectorAll<HTMLInputElement>('input').forEach(el => {
    // The screening thresholds have their own preset and reset controls.
    if (el.id.startsWith('threshold-')) return;
    el.value = el.defaultValue;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  const values = {} as SharedState;
  SHARED_KEYS.forEach(key => {
    const el = sharedInputs[key] ? Object.values(sharedInputs[key]).find(Boolean) : null;
    const val = parseFloat(el?.value ?? '');
    if (!isNaN(val)) {
      values[key] = val;
      sharedState[key] = val;
      setValue(key, val);
    }
  });
  seedStore(values);
}

export function getSharedValues(): SharedState {
  return { ...sharedState };
}

export function getSharedInputs(): SharedInputMap {
  return sharedInputs;
}
