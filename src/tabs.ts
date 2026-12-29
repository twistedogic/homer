import { runParetoSolver } from './pareto-table';
import { loadPersisted, setTab } from './input-store';

export function initTabs(): void {
  const tabBtns = document.querySelectorAll<HTMLButtonElement>('.tab-btn');
  const tabPanels = document.querySelectorAll<HTMLElement>('.tab-panel');

  function switchTab(tabName: string): void {
    tabBtns.forEach(btn => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });
    tabPanels.forEach(panel => {
      panel.classList.toggle('active', panel.id === tabName + '-panel');
    });
    setTab(tabName);
    if (tabName === 'optimize') {
      runParetoSolver();
    }
  }

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab!));
  });

  // Reopen where the user left off; the solver runs again if that tab is Optimize.
  const stored = loadPersisted()?.tab;
  const known = Array.from(tabBtns).some(btn => btn.dataset.tab === stored);
  switchTab(known ? stored! : 'calculator');
}
