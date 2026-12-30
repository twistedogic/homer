import { describe, it, expect } from 'vitest';
import { calculateMortgagePayment, calculateRemainingBalance, SELLING_COST_PCT } from '../calculator';
import {
  calculateBuyVsRent,
  stampDuty,
  PROPERTY_RATES_PCT,
  type BuyVsRentResult,
  type BuyVsRentValues,
} from '../buy-vs-rent';

const DEFAULTS: BuyVsRentValues = {
  price: 3.5,
  size: 200,
  rentSqft: 40,
  managementFee: 5,
  capex: 300,
  mortgageRate: 3.5,
  mortgagePeriod: 30,
  downPayment: 0.7,
  holdingPeriod: 10,
  apprecRate: 3,
  rentApprecRate: 2,
  discountRate: 7,
};

/**
 * Brute-force monthly ledger: both paths start with cash = down payment + stamp duty,
 * surplus cash compounds monthly, the buyer sells the flat at the horizon.
 * The closed form in buy-vs-rent.ts must agree with this at every year boundary.
 */
function ledgerGaps(vals: BuyVsRentValues): number[] {
  const priceM = vals.price * 1_000_000;
  const downPaymentM = vals.downPayment * 1_000_000;
  const principal = priceM - downPaymentM;
  const payment = calculateMortgagePayment(principal, vals.mortgageRate, vals.mortgagePeriod);
  const duty = stampDuty(priceM);
  const monthlyRate = Math.pow(1 + vals.discountRate / 100, 1 / 12) - 1;

  let buyer = downPaymentM + duty;
  let renter = downPaymentM + duty;
  const gaps: number[] = [];

  for (let month = 1; month <= vals.holdingPeriod * 12; month++) {
    const year = Math.floor((month - 1) / 12);
    const rent = vals.size * vals.rentSqft * Math.pow(1 + vals.rentApprecRate / 100, year);
    const own =
      (month <= vals.mortgagePeriod * 12 ? payment : 0) +
      (vals.capex * vals.size / 10) / 12 +
      rent * PROPERTY_RATES_PCT / 100 +
      vals.managementFee * vals.size;

    if (month === 1) buyer -= downPaymentM + duty;   // purchase + stamp duty at t=0
    buyer = buyer * (1 + monthlyRate) - own;
    renter = renter * (1 + monthlyRate) - rent;

    if (month % 12 === 0) {
      const y = month / 12;
      const propValue = priceM * Math.pow(1 + vals.apprecRate / 100, y);
      const balance = month > vals.mortgagePeriod * 12
        ? 0
        : calculateRemainingBalance(principal, vals.mortgageRate, vals.mortgagePeriod, month);
      const sale = propValue - balance - propValue * (SELLING_COST_PCT / 100);
      gaps.push(buyer + sale - renter);
    }
  }
  return gaps;
}

/** Gap at the horizon = the last row of the year table. */
function gapOf(result: BuyVsRentResult): number {
  return result.years[result.years.length - 1].wealthGap;
}

describe('closed form vs monthly ledger', () => {
  it('agrees at every year boundary and at the horizon (defaults)', () => {
    const result = calculateBuyVsRent(DEFAULTS);
    const ledger = ledgerGaps(DEFAULTS);
    expect(ledger).toHaveLength(result.years.length);
    result.years.forEach((row, i) => {
      expect(row.wealthGap).toBeCloseTo(ledger[i], 1);
    });
  });

  it('agrees when the mortgage term ends inside the horizon', () => {
    const vals: BuyVsRentValues = { ...DEFAULTS, mortgagePeriod: 10, holdingPeriod: 15 };
    const result = calculateBuyVsRent(vals);
    const ledger = ledgerGaps(vals);
    result.years.forEach((row, i) => {
      expect(row.wealthGap).toBeCloseTo(ledger[i], 1);
    });
  });

  it('agrees when the property does not appreciate', () => {
    const vals: BuyVsRentValues = { ...DEFAULTS, apprecRate: 0 };
    const result = calculateBuyVsRent(vals);
    const ledger = ledgerGaps(vals);
    result.years.forEach((row, i) => {
      expect(row.wealthGap).toBeCloseTo(ledger[i], 1);
    });
  });
});

describe('stamp duty', () => {
  it('charges a flat HKD 100 up to HKD 4M', () => {
    expect(stampDuty(2_500_000)).toBe(100);
    expect(stampDuty(3_500_000)).toBe(100);
  });

  it('charges the proportional bands', () => {
    expect(stampDuty(6_000_000)).toBe(135_000);  // 2.25%
    expect(stampDuty(8_000_000)).toBe(240_000);  // 3%
    expect(stampDuty(12_000_000)).toBe(450_000); // 3.75%
  });

  it('keeps the scale continuous at a marginal-relief boundary', () => {
    expect(stampDuty(4_323_780)).toBe(64_856);
    expect(stampDuty(4_323_781)).toBe(64_857);
  });

  it('rounds a fractional duty up to the next HKD', () => {
    expect(stampDuty(4_323_781)).toBe(Math.ceil(4_323_781 * 0.015));
    expect(stampDuty(6_642_861)).toBe(199_286); // 3% of 6,642,861 = 199,285.83
  });

  it('reports the stamp duty charged to the buyer', () => {
    expect(calculateBuyVsRent(DEFAULTS).stampDuty).toBe(100);
  });
});

describe('ownership cost', () => {
  it('includes management fee, CAPEX reserve and rates in the monthly cost', () => {
    const { years } = calculateBuyVsRent(DEFAULTS);
    const payment = calculateMortgagePayment(2_800_000, 3.5, 30);
    const expected = payment + (300 * 200 / 10) / 12 + 8000 * PROPERTY_RATES_PCT / 100 + 5 * 200;
    expect(years[0].ownCostMonthly).toBeCloseTo(expected, 0);
  });

  it('drops the mortgage payment once the term has ended', () => {
    const vals: BuyVsRentValues = { ...DEFAULTS, mortgagePeriod: 10, holdingPeriod: 12 };
    const { years } = calculateBuyVsRent(vals);
    expect(years[10].ownCostMonthly).toBeLessThan(years[9].ownCostMonthly);
    const payment = calculateMortgagePayment(2_800_000, 3.5, 10);
    expect(years[10].ownCostMonthly).toBeLessThan(payment);
  });

  it('scales the management fee with size', () => {
    const small = calculateBuyVsRent({ ...DEFAULTS, size: 100 }).years[0].ownCostMonthly;
    const large = calculateBuyVsRent({ ...DEFAULTS, size: 400 }).years[0].ownCostMonthly;
    // management fee + CAPEX reserve + rates all scale with size
    const expectedDelta =
      5 * 300 + (300 * 300 / 10) / 12 + (300 * 40) * PROPERTY_RATES_PCT / 100;
    expect(large - small).toBeCloseTo(expectedDelta, 0);
  });
});

describe('rent side', () => {
  it('charges twelve months of rent with no vacancy', () => {
    const { years } = calculateBuyVsRent(DEFAULTS);
    expect(years[0].rentMonthly).toBeCloseTo(200 * 40, 0);
  });

  it('escalates rent annually', () => {
    const { years } = calculateBuyVsRent(DEFAULTS);
    expect(years[1].rentMonthly).toBeCloseTo(years[0].rentMonthly * 1.02, 0);
  });
});

describe('gap', () => {
  it('puts renting ahead at the default assumptions', () => {
    const result = calculateBuyVsRent(DEFAULTS);
    expect(gapOf(result)).toBeLessThan(0);
  });

  it('matches the final row of the year table', () => {
    const result = calculateBuyVsRent(DEFAULTS);
    expect(result.years[result.years.length - 1].wealthGap).toBeCloseTo(gapOf(result), 6);
  });

  it('reports the monthly difference at the horizon', () => {
    const result = calculateBuyVsRent(DEFAULTS);
    const last = result.years[result.years.length - 1];
    expect(last.monthlyDelta).toBeLessThan(0);
  });

  it('gets better for the buyer as appreciation rises', () => {
    const { sensitivity } = calculateBuyVsRent(DEFAULTS);
    expect(sensitivity).toHaveLength(6);
    for (let i = 1; i < sensitivity.length; i++) {
      expect(sensitivity[i].gap).toBeGreaterThan(sensitivity[i - 1].gap);
    }
    expect(sensitivity[0].apprecRate).toBe(0);
    expect(sensitivity[5].apprecRate).toBe(5);
  });

  it('puts buying ahead with strong appreciation', () => {
    const result = calculateBuyVsRent({ ...DEFAULTS, apprecRate: 8 });
    expect(gapOf(result)).toBeGreaterThan(0);
  });
});
