import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { SHARED_KEYS } from '../shared-state';
import { STORAGE_KEY } from '../input-store';
import { stubEl } from './dom-stub';

/**
 * The Calculator panel is the write path for the whole persistence feature: its input
 * listeners feed the shared funnel, which feeds the store. This spec pins that wiring.
 */
const CALC_DEFAULTS: Record<string, string> = {
  price: '3.5', size: '200', rentSqft: '40', managementFee: '5', capex: '300',
  mortgageRate: '3.5', mortgagePeriod: '30', downPayment: '0.7', holdingPeriod: '10',
  monthsRenters: '11', apprecRate: '3', rentApprecRate: '2', discountRate: '7',
  propertyTaxRate: '15',
};

const els: Record<string, any> = {};
let resultsHtml = '';

/** localStorage stub, backed by a plain map. */
const store = new Map<string, string>();

beforeAll(async () => {
  for (const [id, value] of Object.entries(CALC_DEFAULTS)) els[id] = stubEl(id, value);
  for (const key of SHARED_KEYS) els['opt-' + key] = stubEl('opt-' + key, els[key].value);

  (globalThis as any).document = {
    getElementById: (id: string) => {
      if (id === 'results-container') {
        return { set innerHTML(v: string) { resultsHtml = v; }, get innerHTML() { return resultsHtml; } };
      }
      return els[id] ?? null;
    },
    querySelectorAll: () => [],
  };
  (globalThis as any).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => store.clear(),
  };

  vi.useFakeTimers();

  const { initSharedState } = await import('../shared-state');
  const { initCalculator } = await import('../calculator-ui');
  initSharedState();
  initCalculator();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('calculator panel', () => {
  it('feeds the shared funnel and the store from a keystroke', () => {
    store.clear();

    els.price.value = '4.2';
    els.price.dispatchEvent({ type: 'input' });
    vi.advanceTimersByTime(300);

    // The other panels followed the change...
    expect(els['opt-price'].value).toBe('4.2');
    // ...and the store kept it.
    expect(JSON.parse(store.get(STORAGE_KEY)!).values.price).toBe(4.2);
  });

  it('recalculates the results', () => {
    els.price.value = '4.2';
    els.price.dispatchEvent({ type: 'input' });

    expect(resultsHtml).toContain('IRR');
    expect(resultsHtml).toContain('Cash Flow / Year');
  });
});
