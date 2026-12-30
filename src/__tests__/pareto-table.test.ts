import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { SHARED_KEYS } from '../shared-state';
import { stubEl } from './dom-stub';

/**
 * The Optimize panel writes its table into a container element. The stub records every
 * write so the spec can count how many times the solver ran.
 */
const writes: string[] = [];

const els: Record<string, any> = {};

const container = {
  querySelectorAll: () => [],
  set innerHTML(v: string) { writes.push(v); },
  get innerHTML() { return ''; },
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
  els['optimize-panel'] = stubEl('optimize-panel');
  els['optimize-panel'].classList.add('active');

  (globalThis as any).document = {
    getElementById: (id: string) => (id === 'optimize-table-container' ? container : (els[id] ?? null)),
    querySelectorAll: () => [],
  };

  vi.useFakeTimers();

  const { initSharedState } = await import('../shared-state');
  const { initParetoTableListeners } = await import('../pareto-table');
  initSharedState();
  initParetoTableListeners();
});

afterAll(() => {
  vi.useRealTimers();
});

describe('optimize table', () => {
  it('solves once for a burst of input events', async () => {
    writes.length = 0;

    // A reset dispatches one input event per Optimize input.
    for (const key of SHARED_KEYS) {
      els['opt-' + key].dispatchEvent({ type: 'input' });
    }
    vi.advanceTimersByTime(200);

    expect(writes.filter(w => w.includes('Calculating optimal solutions')).length).toBe(1);
    expect(writes.filter(w => w.includes('optimize-table')).length).toBe(1);
  });

  it('does not solve while the Optimize panel is not active', async () => {
    writes.length = 0;
    els['optimize-panel'].classList.remove('active');

    els['opt-price'].dispatchEvent({ type: 'input' });
    vi.advanceTimersByTime(200);

    expect(writes.filter(w => w.includes('Calculating optimal solutions')).length).toBe(0);

    els['optimize-panel'].classList.add('active');
  });
});
