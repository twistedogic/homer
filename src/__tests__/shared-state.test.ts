import { describe, it, expect, beforeAll } from 'vitest';
import { SHARED_KEYS } from '../shared-state';

/** DOM stub covering the shared keys on every panel. */
const els: Record<string, any> = {};
function stubEl(id: string, value: string) {
  return {
    id,
    value,
    classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } },
    addEventListener() {},
  };
}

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

  (globalThis as any).document = { getElementById: (id: string) => els[id] ?? null };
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
