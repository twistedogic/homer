/** Inputs the calculator, screening and buy-vs-rent panels all ask for. */
export interface CommonValues {
  price: number;
  size: number;
  rentSqft: number;
  managementFee: number;
  capex: number;
  mortgageRate: number;
  mortgagePeriod: number;
  downPayment: number;
  holdingPeriod: number;
  apprecRate: number;
  rentApprecRate: number;
  discountRate: number;
}

/**
 * Range checks shared by every panel, keyed by field name. A field is invalid
 * when the rule is false, so NaN fails every rule it appears in.
 */
export function commonRules(v: CommonValues): Record<keyof CommonValues, boolean> {
  return {
    price: v.price > 0,
    size: v.size > 0,
    rentSqft: v.rentSqft > 0,
    managementFee: v.managementFee >= 0,
    capex: v.capex >= 0,
    mortgageRate: v.mortgageRate > 0 && v.mortgageRate <= 30,
    mortgagePeriod: v.mortgagePeriod > 0 && v.mortgagePeriod <= 50,
    downPayment: v.downPayment > 0 && v.downPayment <= v.price,
    holdingPeriod: v.holdingPeriod > 0 && v.holdingPeriod <= 50,
    apprecRate: v.apprecRate >= 0 && v.apprecRate <= 20,
    rentApprecRate: v.rentApprecRate >= 0 && v.rentApprecRate <= 20,
    discountRate: v.discountRate > 0 && v.discountRate <= 30,
  };
}
