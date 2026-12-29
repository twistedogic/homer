import { parseNumber, formatCurrency, formatCompactSignedCurrency } from './formatting';
import { calculateBuyVsRent, type BuyVsRentValues } from './buy-vs-rent';
import { syncSharedInput, SHARED_KEYS, type SharedKey } from './shared-state';
import { renderSummary } from './summary-strip';
import { commonRules } from './validation';

const BVR_FIELDS = [
  'price', 'size', 'rentSqft', 'managementFee', 'capex', 'mortgageRate',
  'mortgagePeriod', 'downPayment', 'holdingPeriod', 'apprecRate', 'rentApprecRate', 'discountRate',
] as const;

const bvrInputs = Object.fromEntries(
  BVR_FIELDS.map(field => [field, document.getElementById('bvr-' + field) as HTMLInputElement]),
) as Record<(typeof BVR_FIELDS)[number], HTMLInputElement>;

function parseInputs(): { valid: boolean; values: BuyVsRentValues } {
  const vals: BuyVsRentValues = {
    price: parseNumber(bvrInputs.price.value),
    size: parseNumber(bvrInputs.size.value),
    rentSqft: parseNumber(bvrInputs.rentSqft.value),
    managementFee: parseNumber(bvrInputs.managementFee.value),
    capex: parseNumber(bvrInputs.capex.value),
    mortgageRate: parseNumber(bvrInputs.mortgageRate.value),
    mortgagePeriod: parseNumber(bvrInputs.mortgagePeriod.value),
    downPayment: parseNumber(bvrInputs.downPayment.value),
    holdingPeriod: parseNumber(bvrInputs.holdingPeriod.value),
    apprecRate: parseNumber(bvrInputs.apprecRate.value),
    rentApprecRate: parseNumber(bvrInputs.rentApprecRate.value),
    discountRate: parseNumber(bvrInputs.discountRate.value),
  };

  const rules = commonRules(vals);

  let allValid = true;
  for (const [key, valid] of Object.entries(rules)) {
    const input = bvrInputs[key as keyof typeof bvrInputs];
    // An empty field is not yet wrong: no red paint, but still invalid.
    input.classList.toggle('invalid', !valid && input.value.trim() !== '');
    if (!valid) allValid = false;
  }

  return { valid: allValid, values: vals };
}

function signedCurrency(value: number): string {
  return (value > 0 ? '+' : '') + formatCurrency(value);
}

function render(container: HTMLElement, result: ReturnType<typeof calculateBuyVsRent>, holdingPeriod: number): void {
  const last = result.years[result.years.length - 1];
  const gap = last.wealthGap;
  const ahead = gap >= 0;

  let html = `
    <div class="metrics">
      <div class="metric">
        <div class="metric-label">Wealth Gap at Year ${holdingPeriod}</div>
        <div class="metric-value ${gap < 0 ? 'negative' : ''}">${signedCurrency(gap)}</div>
      </div>
      <div class="metric">
        <div class="metric-label">${ahead ? 'Buying Ahead By' : 'Renting Ahead By'}</div>
        <div class="metric-value">${formatCurrency(Math.abs(gap))}</div>
      </div>
      <div class="metric">
        <div class="metric-label">Monthly Δ at Year ${holdingPeriod}</div>
        <div class="metric-value ${last.monthlyDelta < 0 ? 'negative' : ''}">${signedCurrency(last.monthlyDelta)}</div>
      </div>
      <div class="metric">
        <div class="metric-label">Stamp Duty</div>
        <div class="metric-value">${formatCurrency(result.stampDuty)}</div>
      </div>
    </div>

    <h2 class="section-heading">Gap by Appreciation</h2>
    <div class="cashflow-table-container">
      <table class="cashflow-table">
        <thead>
          <tr>
            ${result.sensitivity.map(s => `<th>${s.apprecRate}%</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          <tr>
            ${result.sensitivity.map(s =>
              `<td class="${s.gap >= 0 ? 'positive' : 'negative'}">${signedCurrency(s.gap)}</td>`
            ).join('')}
          </tr>
        </tbody>
      </table>
    </div>

    <h2 class="section-heading" style="margin-top: 20px;">Cash Flow / Year</h2>
    <div class="cashflow-table-container">
      <table class="cashflow-table">
        <thead>
          <tr>
            <th>Year</th>
            <th>Own /mo</th>
            <th>Rent /mo</th>
            <th>Δ/mo</th>
            <th>Wealth gap</th>
          </tr>
        </thead>
        <tbody>
  `;

  for (const row of result.years) {
    html += `
      <tr>
        <td>${row.year}</td>
        <td>${formatCurrency(row.ownCostMonthly)}</td>
        <td>${formatCurrency(row.rentMonthly)}</td>
        <td>${signedCurrency(row.monthlyDelta)}</td>
        <td class="${row.wealthGap >= 0 ? 'positive' : 'negative'}">${signedCurrency(row.wealthGap)}</td>
      </tr>
    `;
  }

  html += `
        </tbody>
      </table>
    </div>
  `;

  container.innerHTML = html;

  renderSummary('bvr-summary', [
    { label: `Wealth Gap Y${holdingPeriod} (HKD)`, value: formatCompactSignedCurrency(gap), className: gap < 0 ? 'negative' : '' },
    { label: `Monthly Δ Y${holdingPeriod} (HKD)`, value: formatCompactSignedCurrency(last.monthlyDelta), className: last.monthlyDelta < 0 ? 'negative' : '' },
  ]);
}

function update(): void {
  const container = document.getElementById('buy-vs-rent-results')!;
  const { valid, values } = parseInputs();
  if (!valid) {
    container.innerHTML = '<div class="placeholder-results">Enter valid inputs to see the comparison</div>';
    return;
  }
  render(container, calculateBuyVsRent(values), values.holdingPeriod);
}

export function initBuyVsRent(): void {
  for (const [key, input] of Object.entries(bvrInputs)) {
    input.addEventListener('input', () => {
      if (SHARED_KEYS.includes(key as SharedKey)) {
        syncSharedInput(key as SharedKey, 'bvr');
      }
      update();
    });
  }

  update();
}
