export interface SummaryCell {
  label: string;
  value: string;
  className?: string;
}

/** Writes the mobile summary strip of a panel. No-op when the strip is absent. */
export function renderSummary(id: string, cells: SummaryCell[]): void {
  const strip = document.getElementById(id);
  if (!strip) return;
  strip.innerHTML = cells.map(c => `
    <div class="summary-cell">
      <div class="summary-label">${c.label}</div>
      <div class="summary-value ${c.className ?? ''}">${c.value}</div>
    </div>
  `).join('');
}
