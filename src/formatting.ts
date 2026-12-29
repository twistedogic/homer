export const CURRENCY_PREFIX = 'HKD ';

export function formatCurrency(num: number): string {
  const absNum = Math.abs(num);
  const formatted = absNum.toLocaleString('en-HK', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  return (num < 0 ? '-' : '') + CURRENCY_PREFIX + formatted;
}

/** Compact currency for the mobile summary strip: 1.2M / 412K / 940, no unit. */
export function formatCompactCurrency(num: number): string {
  if (isNaN(num)) return '—';
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  if (abs >= 1_000_000) return sign + trimZero((abs / 1_000_000).toFixed(1)) + 'M';
  if (abs >= 1_000) return sign + trimZero((abs / 1_000).toFixed(1)) + 'K';
  return sign + Math.round(abs);
}

/** Same magnitudes as formatCompactCurrency, with an explicit `+` on positive values. */
export function formatCompactSignedCurrency(num: number): string {
  if (isNaN(num)) return '—';
  return (num > 0 ? '+' : '') + formatCompactCurrency(num);
}

function trimZero(s: string): string {
  return s.endsWith('.0') ? s.slice(0, -2) : s;
}

export function formatPercent(decimal: number): string {
  return (decimal * 100).toFixed(1) + '%';
}

export function parseNumber(val: any): number {
  if (typeof val === 'number') return val;
  if (!val) return NaN;
  const cleaned = val.toString().replace(/HKD\s*/gi, '').replace(/,/g, '').trim();
  return parseFloat(cleaned);
}
