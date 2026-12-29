import './styles/base.css';
import './styles/tabs.css';
import './styles/calculator.css';
import './styles/pareto-table.css';
import './styles/screening.css';
import './styles/pwa.css';

import { initSharedState, resetInputs } from './shared-state';
import { initTabs } from './tabs';
import { initCalculator } from './calculator-ui';
import { initParetoTableListeners } from './pareto-table';
import { initScreening } from './screening-ui';
import { initBuyVsRent } from './buy-vs-rent-ui';
import { initPWA } from './pwa';

initSharedState();
initTabs();
initCalculator();
initParetoTableListeners();
initScreening();
initBuyVsRent();
initPWA();

// Wired after the panels so the reset events reach every listener.
document.getElementById('reset-btn')?.addEventListener('click', resetInputs);
