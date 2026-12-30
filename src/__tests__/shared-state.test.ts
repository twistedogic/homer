import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { SHARED_KEYS, type SharedKey } from '../shared-state';
import { STORAGE_KEY } from '../input-store';
import { stubEl } from './dom-stub';

/** DOM stub covering the shared keys on every panel. */
const els: Record<string, any> = {};

/** The Optimize panel has no down payment or mortgage period field. */
const NO_OPT_INPUT = new Set(['downPayment', 'mortgagePeriod']);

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
    monthsRenters: '11', capex: '300', downPayment: '0.7', mortgagePeriod: '30',
  };
  for (const key of SHARED_KEYS) {
    els[key] = stubEl(key, defaults[key]);
    // The Optimize panel sweeps the down payment and the mortgage period, so it has no field for them.
    if (!NO_OPT_INPUT.has(key)) els['opt-' + key] = stubEl('opt-' + key, defaults[key]);
    els['scr-' + key] = stubEl('scr-' + key, defaults[key]);
  }
  els['bvr-price'] = stubEl('bvr-price', '3.5');
  els['bvr-size'] = stubEl('bvr-size', '200');
  els['bvr-rentSqft'] = stubEl('bvr-rentSqft', '40');
  els['bvr-managementFee'] = stubEl('bvr-managementFee', '5');
  els['bvr-capex'] = stubEl('bvr-capex', '300');
  els['bvr-mortgageRate'] = stubEl('bvr-mortgageRate', '3.5');
  els['bvr-downPayment'] = stubEl('bvr-downPayment', '0.7');
  els['bvr-mortgagePeriod'] = stubEl('bvr-mortgagePeriod', '30');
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
    // the Optimize panel sweeps these two
    expect(inputs.downPayment.opt).toBeNull();
    expect(inputs.mortgagePeriod.opt).toBeNull();
  });

  it('gives the Calculator panel an input for every shared key', async () => {
    const { initSharedState, getSharedInputs } = await import('../shared-state');
    initSharedState();
    const inputs = getSharedInputs();
    for (const key of SHARED_KEYS) {
      expect(inputs[key].calc, `no Calculator input for ${key}`).toBeTruthy();
    }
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
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('restores a stored value into every panel and seeds the shared state', async () => {
    store.set(STORAGE_KEY, JSON.stringify({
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

  it.each(['downPayment', 'mortgagePeriod'])('restores a stored %s into every panel that has one', async (key) => {
    store.set(STORAGE_KEY, JSON.stringify({
      version: 1,
      values: { [key]: 20 },
      tab: 'calculator',
    }));

    const { initSharedState, syncSharedInput } = await import('../shared-state');
    initSharedState();

    expect(els[key].value).toBe('20');
    expect(els['scr-' + key].value).toBe('20');
    expect(els['bvr-' + key].value).toBe('20');

    // and the store keeps it
    els[key].value = '25';
    syncSharedInput(key as SharedKey, 'calc');
    vi.advanceTimersByTime(300);
    expect(JSON.parse(store.get(STORAGE_KEY)!).values[key]).toBe(25);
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

  it('reaches the panels\' input listeners', async () => {
    const { initSharedState, resetInputs } = await import('../shared-state');
    initSharedState();

    const heard: string[] = [];
    const onCalc = () => heard.push('calc');
    const onOpt = () => heard.push('opt');
    els.price.addEventListener('input', onCalc);
    els['opt-price'].addEventListener('input', onOpt);

    resetInputs();

    expect(heard).toContain('calc');
    expect(heard).toContain('opt');

    els.price.removeEventListener('input', onCalc);
    els['opt-price'].removeEventListener('input', onOpt);
  });

  it('leaves the stored scenario holding the defaults', async () => {
    const { initSharedState, resetInputs, syncSharedInput } = await import('../shared-state');
    initSharedState();

    // The Calculator panel wires every shared input to the shared funnel.
    const wired: [string, () => void][] = [];
    for (const key of SHARED_KEYS) {
      const fn = () => syncSharedInput(key, 'calc');
      els[key].addEventListener('input', fn);
      wired.push([key, fn]);
    }

    els.price.value = '9.9';
    syncSharedInput('price', 'calc');
    vi.advanceTimersByTime(300);
    expect(JSON.parse(store.get(STORAGE_KEY)!).values.price).toBe(9.9);

    resetInputs();
    vi.advanceTimersByTime(300);

    const payload = JSON.parse(store.get(STORAGE_KEY)!);
    expect(payload.values.price).toBe(3.5);
    expect(payload.values.size).toBe(200);

    for (const [key, fn] of wired) els[key].removeEventListener('input', fn);
  });

  it('ignores a stored key outside the shared inputs and never writes it back', async () => {
    store.set(STORAGE_KEY, JSON.stringify({
      version: 1,
      values: { price: 4.2, bogus: 7 },
      tab: 'calculator',
    }));

    const { initSharedState, syncSharedInput } = await import('../shared-state');
    initSharedState();

    expect(els.price.value).toBe('4.2');
    expect(els['opt-price'].value).toBe('4.2');

    els.price.value = '5';
    syncSharedInput('price', 'calc');
    vi.advanceTimersByTime(300);

    const payload = JSON.parse(store.get(STORAGE_KEY)!);
    expect(payload.values.price).toBe(5);
    expect(payload.values.bogus).toBeUndefined();
    expect(Object.keys(payload.values).sort()).toEqual([...SHARED_KEYS].sort());
  });
});
