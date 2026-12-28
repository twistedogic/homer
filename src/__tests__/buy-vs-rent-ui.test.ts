import { describe, it, expect, beforeAll } from 'vitest';

/**
 * Minimal DOM stub: the app has no DOM test dependency, so the Buy vs Rent UI is
 * exercised against a hand-rolled stub of the elements it touches.
 */
const VALUES: Record<string, string> = {
  'bvr-price': '3.5', 'bvr-size': '200', 'bvr-rentSqft': '40', 'bvr-managementFee': '5',
  'bvr-capex': '300', 'bvr-mortgageRate': '3.5', 'bvr-mortgagePeriod': '30',
  'bvr-downPayment': '0.7', 'bvr-holdingPeriod': '10', 'bvr-apprecRate': '3',
  'bvr-rentApprecRate': '2', 'bvr-discountRate': '7',
};

const listeners: Record<string, () => void> = {};
const els: Record<string, any> = {};
let html = '';

function stubEl(id: string) {
  return {
    id,
    value: VALUES[id] ?? '',
    classList: { toggle() {}, add() {}, remove() {}, contains() { return false; } },
    addEventListener(_type: string, fn: () => void) { listeners[id] = fn; },
  };
}

(globalThis as any).document = {
  getElementById(id: string) {
    if (!els[id]) {
      els[id] = id === 'buy-vs-rent-results'
        ? { set innerHTML(v: string) { html = v; }, get innerHTML() { return html; } }
        : stubEl(id);
    }
    return els[id];
  },
};

describe('buy vs rent UI', () => {
  beforeAll(async () => {
    const { initSharedState } = await import('../shared-state');
    const { initBuyVsRent } = await import('../buy-vs-rent-ui');
    initSharedState();
    initBuyVsRent();
  });

  it('renders the gap, the monthly delta and the stamp duty', () => {
    expect(html).toContain('Wealth Gap at Year 10');
    expect(html).toContain('-HKD 656,617');
    expect(html).toContain('Renting Ahead By');
    expect(html).toContain('HKD 262,500');
  });

  it('renders the appreciation sensitivity strip', () => {
    expect(html).toContain('Gap by Appreciation');
    expect(html).toContain('-HKD 1,776,064');
    expect(html).toContain('+HKD 270,988');
  });

  it('renders the yearly cashflow table', () => {
    expect(html).toContain('Cumulative gap');
    expect(html).toContain('HKD 14,313');
    expect(html).toContain('HKD 8,000');
  });

  it('withholds results when an input is invalid', () => {
    els['bvr-managementFee'].value = '-1';
    listeners['bvr-managementFee']();
    expect(html).toContain('Enter valid inputs');
  });

  it('recalculates when an input changes', () => {
    els['bvr-managementFee'].value = '0';
    els['bvr-apprecRate'].value = '8';
    listeners['bvr-apprecRate']();
    expect(html).toContain('Wealth Gap at Year 10');
    expect(html).toContain('Buying Ahead By');
  });
});
