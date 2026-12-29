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
  SHARED_KEYS.forEach(key => {
    const inputs = {} as SharedInputMap[SharedKey];
    let first: HTMLInputElement | null = null;
    for (const panel of PANELS) {
      const el = getPanelInput(key, PANEL_PREFIX[panel]);
      if (!first && el) first = el;
      inputs[panel] = el;
    }
    sharedState[key] = parseFloat(first!.value);
    sharedInputs[key] = inputs;
  });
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
}

export function getSharedValues(): SharedState {
  return { ...sharedState };
}

export function getSharedInputs(): SharedInputMap {
  return sharedInputs;
}
