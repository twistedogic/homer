import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';
import { SHARED_KEYS } from '../shared-state';

/** DOM stub covering the shared keys on every panel. */
const els: Record<string, any> = {};
function stubEl(id: string, value: string) {
  return {
    id,
    value,
    defaultValue: value,
    classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } },
    addEventListener() {},
    dispatchEvent() { return true; },
  };
}

/** localStorage stub, backed by a plain map. */
const store = new Map<string, string>();
const localStorageStub = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => { store.set(k, v); },
  removeItem: (k: string) => { store.delete(k); },
  clear: () => store.clear(),
};

beforeAll(async () => {
  const defaults: Record<string, string> = {
    price: '3.5', size: '200', rentSqft: '40', managementFee: '5', mortgageRate: '3.5',
    apprecRate: '3', rentApprecRate: '2', discountRate: '7', propertyTaxRate: '15',
    monthsRenters: '11', capex: '300',
  };
  for (const key of SHARED_KEYS) {
    els[key] = stubEl(key, defaults[key]);
    els['opt-' + key] = stubEl('opt-' + key, defaults[key]);
    els['scr-' + key] = stubEl('scr-' + key, defaults[key]);
  }
  els['bvr-price'] = stubEl('bvr-price', '3.5');
  els['bvr-size'] = stubEl('bvr-size', '200');
  els['bvr-rentSqft'] = stubEl('bvr-rentSqft', '40');
  els['bvr-managementFee'] = stubEl('bvr-managementFee', '5');
  els['bvr-capex'] = stubEl('bvr-capex', '300');
  els['bvr-mortgageRate'] = stubEl('bvr-mortgageRate', '3.5');
  els['bvr-apprecRate'] = stubEl('bvr-apprecRate', '3');
  els['bvr-rentApprecRate'] = stubEl('bvr-rentApprecRate', '2');
  els['bvr-discountRate'] = stubEl('bvr-discountRate', '7');

  (globalThis as any).document = {
    getElementById: (id: string) => els[id] ?? null,
    querySelectorAll: () => Object.values(els),
  };
  (globalThis as any).localStorage = localStorageStub;
});

describe('shared state', () => {
  it('maps every panel, including the new buy vs rent panel', async () => {
    const { initSharedState, getSharedInputs } = await import('../shared-state');
    initSharedState();
    const inputs = getSharedInputs();
    expect(inputs.price.calc).toBe(els.price);
    expect(inputs.price.opt).toBe(els['opt-price']);
    expect(inputs.price.scr).toBe(els['scr-price']);
    expect(inputs.price.bvr).toBe(els['bvr-price']);
  });

  it('leaves panels without an input as null', async () => {
    const { getSharedInputs } = await import('../shared-state');
    const inputs = getSharedInputs();
    expect(inputs.propertyTaxRate.bvr).toBeNull();
    expect(inputs.monthsRenters.bvr).toBeNull();
  });

  it('syncs a calculator change to the other panels', async () => {
    const { syncSharedInput } = await import('../shared-state');
    els.price.value = '4.2';
    syncSharedInput('price', 'calc');
    expect(els['opt-price'].value).toBe('4.2');
    expect(els['scr-price'].value).toBe('4.2');
    expect(els['bvr-price'].value).toBe('4.2');
  });

  it('syncs a buy vs rent change back to the other panels', async () => {
    const { syncSharedInput } = await import('../shared-state');
    els['bvr-rentSqft'].value = '45';
    syncSharedInput('rentSqft', 'bvr');
    expect(els.rentSqft.value).toBe('45');
    expect(els['opt-rentSqft'].value).toBe('45');
    expect(els['scr-rentSqft'].value).toBe('45');
  });

  it('ignores a half-typed value instead of propagating NaN', async () => {
    const { syncSharedInput, getSharedValues } = await import('../shared-state');
    // a number input reports "" while a decimal is half-typed
    els.price.value = '';
    syncSharedInput('price', 'calc');
    expect(els['opt-price'].value).toBe('4.2');
    expect(els['scr-price'].value).toBe('4.2');
    expect(els['bvr-price'].value).toBe('4.2');
    expect(getSharedValues().price).toBe(4.2);
  });
});

describe('persistence', () => {
  beforeEach(() => {
    store.clear();
    vi.resetModules();
  });

  it('restores a stored value into every panel and seeds the shared state', async () => {
    store.set('homer-inputs-v1', JSON.stringify({
      version: 1,
      values: { price: 4.2 },
      tab: 'screening',
    }));

    const { initSharedState, getSharedValues } = await import('../shared-state');
    initSharedState();

    expect(els.price.value).toBe('4.2');
    expect(els['opt-price'].value).toBe('4.2');
    expect(els['scr-price'].value).toBe('4.2');
    expect(els['bvr-price'].value).toBe('4.2');
    expect(getSharedValues().price).toBe(4.2);
    // a key that was not stored keeps its default
    expect(els.size.value).toBe('200');
  });

  it('resets every input to its default value', async () => {
    const { initSharedState, resetInputs } = await import('../shared-state');
    initSharedState();

    els.price.value = '9.9';
    els['opt-price'].value = '9.9';
    els['scr-size'].value = '999';

    resetInputs();

    expect(els.price.value).toBe('3.5');
    expect(els['opt-price'].value).toBe('3.5');
    expect(els['scr-size'].value).toBe('200');
  });
});
