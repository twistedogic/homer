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
let stripHtml = '';

function stubEl(id: string) {
  const classes = new Set<string>();
  return {
    id,
    value: VALUES[id] ?? '',
    classes,
    classList: {
      toggle(name: string, on?: boolean) { on ? classes.add(name) : classes.delete(name); },
      add(name: string) { classes.add(name); },
      remove(name: string) { classes.delete(name); },
      contains(name: string) { return classes.has(name); },
    },
    addEventListener(_type: string, fn: () => void) { listeners[id] = fn; },
  };
}

(globalThis as any).document = {
  getElementById(id: string) {
    if (!els[id]) {
      els[id] = id === 'buy-vs-rent-results'
        ? { set innerHTML(v: string) { html = v; }, get innerHTML() { return html; } }
        : id === 'bvr-summary'
          ? { set innerHTML(v: string) { stripHtml = v; }, get innerHTML() { return stripHtml; } }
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

  it('fills the mobile summary strip with the compact gap', () => {
    expect(stripHtml).toContain('Wealth Gap Y10 (HKD)');
    expect(stripHtml).toContain('-656.6K');
    expect(stripHtml).toContain('Monthly Δ Y10 (HKD)');
  });

  it('renders the appreciation sensitivity strip', () => {
    expect(html).toContain('Gap by Appreciation');
    expect(html).toContain('-HKD 1,776,064');
    expect(html).toContain('+HKD 270,988');
  });

  it('renders the yearly cashflow table', () => {
    expect(html).toContain('Wealth gap');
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

  it('does not paint an empty field as invalid', () => {
    els['bvr-managementFee'].value = '';
    listeners['bvr-managementFee']();
    expect(els['bvr-managementFee'].classes.has('invalid')).toBe(false);
    expect(html).toContain('Enter valid inputs');
  });

  it('paints an out-of-range value as invalid', () => {
    els['bvr-managementFee'].value = '-1';
    listeners['bvr-managementFee']();
    expect(els['bvr-managementFee'].classes.has('invalid')).toBe(true);
  });

  it('paints a non-numeric value as invalid', () => {
    els['bvr-managementFee'].value = 'abc';
    listeners['bvr-managementFee']();
    expect(els['bvr-managementFee'].classes.has('invalid')).toBe(true);
  });
});
