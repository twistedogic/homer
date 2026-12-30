import { calculateMortgagePayment, calculateRemainingBalance, SELLING_COST_PCT } from './calculator';

export interface BuyVsRentValues {
  price: number;          // M HKD
  size: number;           // sq ft
  rentSqft: number;       // HKD/sqft/mo
  managementFee: number;  // HKD/sqft/mo
  capex: number;          // HKD/sqft/10yr
  mortgageRate: number;   // %
  mortgagePeriod: number; // years
  downPayment: number;    // M HKD
  holdingPeriod: number;  // years
  apprecRate: number;     // %
  rentApprecRate: number; // %
  discountRate: number;   // % (also the reinvestment rate for surplus cash)
}

export interface BuyVsRentYear {
  year: number;
  ownCostMonthly: number;
  rentMonthly: number;
  monthlyDelta: number;   // rent - own cost
  wealthGap: number;  // HKD, buyer - renter, at end of year
}

export interface BuyVsRentResult {
  years: BuyVsRentYear[];
  stampDuty: number;
  sensitivity: { apprecRate: number; gap: number }[];
}

/** Hong Kong property rates on the property, as a share of gross annual rent. */
export const PROPERTY_RATES_PCT = 3;
/** Appreciation rates shown in the sensitivity strip. */
export const SENSITIVITY_APPREC_RATES = [0, 1, 2, 3, 4, 5];

/**
 * Hong Kong residential stamp duty (AVD), effective 26 February 2026 (Part 1 of Scale 1 /
 * Scale 2). Each band is [upper bound, lower bound, base duty, rate on the excess]:
 * duty = base + rate × (price − lower), with lower = 0 for flat and proportional bands.
 * Update the table when a Budget changes the schedule.
 * Sources: https://www.gov.hk/en/residents/taxes/stamp/stamp_duty_rates.htm
 *          https://www.ird.gov.hk/eng/faq/avd.htm
 */
const AVD_BANDS: [number, number, number, number][] = [
  [4_000_000, 0, 100, 0],
  [4_323_780, 4_000_000, 100, 0.2],
  [4_500_000, 0, 0, 0.015],
  [4_935_480, 4_500_000, 67_500, 0.1],
  [6_000_000, 0, 0, 0.0225],
  [6_642_860, 6_000_000, 135_000, 0.1],
  [9_000_000, 0, 0, 0.03],
  [10_080_000, 9_000_000, 270_000, 0.1],
  [20_000_000, 0, 0, 0.0375],
  [21_739_120, 20_000_000, 750_000, 0.1],
  [100_000_000, 0, 0, 0.0425],
  [109_574_470, 100_000_000, 4_250_000, 0.3],
  [Infinity, 0, 0, 0.065],
];

export function stampDuty(price: number): number {
  const [, lower, base, rate] =
    AVD_BANDS.find(([upTo]) => price <= upTo) ?? AVD_BANDS[AVD_BANDS.length - 1];
  return Math.ceil(base + rate * (price - lower));
}

function monthlyRent(vals: BuyVsRentValues, month: number): number {
  const year = Math.floor((month - 1) / 12);
  return vals.size * vals.rentSqft * Math.pow(1 + vals.rentApprecRate / 100, year);
}

function ownershipCost(vals: BuyVsRentValues, month: number, mortgagePayment: number): number {
  const rent = monthlyRent(vals, month);
  const mortgage = month <= vals.mortgagePeriod * 12 ? mortgagePayment : 0;
  const capex = (vals.capex * vals.size / 10) / 12;
  const rates = rent * PROPERTY_RATES_PCT / 100;
  const management = vals.managementFee * vals.size;
  return mortgage + capex + rates + management;
}

/** One row per year: what both paths pay, plus what the buyer still owes. */
interface YearRow {
  year: number;
  ownCostMonthly: number;
  rentMonthly: number;
  monthlyDelta: number;
  acc: number;      // compounded rent - own cost
  balance: number;  // mortgage balance at year end
}

/** What both paths pay each year. Independent of the appreciation rate. */
function yearRows(vals: BuyVsRentValues): YearRow[] {
  const priceM = vals.price * 1_000_000;
  const downPaymentM = vals.downPayment * 1_000_000;
  const principal = priceM - downPaymentM;
  const payment = calculateMortgagePayment(principal, vals.mortgageRate, vals.mortgagePeriod);
  const monthlyRate = Math.pow(1 + vals.discountRate / 100, 1 / 12) - 1;

  const rows: YearRow[] = [];
  // acc = sum over months to date of (rent - own cost), compounded to the current month
  let acc = 0;

  for (let month = 1; month <= vals.holdingPeriod * 12; month++) {
    const rent = monthlyRent(vals, month);
    const own = ownershipCost(vals, month, payment);
    acc = acc * (1 + monthlyRate) + (rent - own);

    if (month % 12 !== 0) continue;

    rows.push({
      year: month / 12,
      ownCostMonthly: own,
      rentMonthly: rent,
      monthlyDelta: rent - own,
      acc,
      balance: month > vals.mortgagePeriod * 12
        ? 0
        : calculateRemainingBalance(principal, vals.mortgageRate, vals.mortgagePeriod, month),
    });
  }
  return rows;
}

/** Buyer wealth minus renter wealth at the end of each year, for one appreciation rate. */
function gaps(vals: BuyVsRentValues, rows: YearRow[], apprecRate: number, invested: number): number[] {
  const priceM = vals.price * 1_000_000;
  const annualRate = 1 + vals.discountRate / 100;
  return rows.map(row => {
    const propValue = priceM * Math.pow(1 + apprecRate / 100, row.year);
    const saleProceeds = propValue - row.balance - propValue * (SELLING_COST_PCT / 100);
    return saleProceeds - invested * Math.pow(annualRate, row.year) + row.acc;
  });
}

export function calculateBuyVsRent(vals: BuyVsRentValues): BuyVsRentResult {
  const duty = stampDuty(vals.price * 1_000_000);
  const invested = vals.downPayment * 1_000_000 + duty;
  const rows = yearRows(vals);
  const gapAt = (apprecRate: number) => gaps(vals, rows, apprecRate, invested);
  const baseGaps = gapAt(vals.apprecRate);

  return {
    years: rows.map((row, i) => ({
      year: row.year,
      ownCostMonthly: row.ownCostMonthly,
      rentMonthly: row.rentMonthly,
      monthlyDelta: row.monthlyDelta,
      wealthGap: baseGaps[i],
    })),
    stampDuty: duty,
    sensitivity: SENSITIVITY_APPREC_RATES.map(apprecRate => ({
      apprecRate,
      gap: gapAt(apprecRate)[rows.length - 1],
    })),
  };
}
