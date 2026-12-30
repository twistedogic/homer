import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { STORAGE_KEY } from '../input-store';

const TABS = ['calculator', 'screening', 'optimize', 'buyvsrent'];

function stubEl(id: string, active = false) {
  const classes = new Set<string>(active ? ['active'] : []);
  return {
    id,
    dataset: {} as Record<string, string>,
    classes,
    classList: {
      toggle(name: string, on?: boolean) {
        if (on === undefined) classes.has(name) ? classes.delete(name) : classes.add(name);
        else if (on) classes.add(name);
        else classes.delete(name);
      },
      contains: (name: string) => classes.has(name),
    },
    setAttribute() {},
    addEventListener() {},
  };
}

const store = new Map<string, string>();
const tabBtns = TABS.map(t => stubEl('btn-' + t));
const tabPanels = TABS.map(t => stubEl(t + '-panel', t === 'calculator'));

beforeEach(() => {
  store.clear();
  tabBtns.forEach(b => b.dataset.tab = b.id.replace('btn-', ''));
  tabPanels.forEach(p => {
    p.classes.clear();
    if (p.id === 'calculator-panel') p.classes.add('active');
  });
  (globalThis as any).document = {
    querySelectorAll: (sel: string) => (sel === '.tab-btn' ? tabBtns : tabPanels),
    getElementById: () => null,
  };
  (globalThis as any).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => store.clear(),
  };
  vi.resetModules();
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('tabs', () => {
  it('falls back to the calculator tab when nothing is stored', async () => {
    const { initTabs } = await import('../tabs');
    initTabs();
    expect(tabPanels[0].classes.has('active')).toBe(true);
    expect(tabPanels[1].classes.has('active')).toBe(false);
  });

  it('restores the stored tab and persists it', async () => {
    store.set(STORAGE_KEY, JSON.stringify({ version: 1, values: {}, tab: 'screening' }));
    const { initTabs } = await import('../tabs');
    initTabs();

    expect(tabPanels[1].classes.has('active')).toBe(true);
    expect(tabPanels[0].classes.has('active')).toBe(false);

    vi.advanceTimersByTime(300);
    expect(JSON.parse(store.get(STORAGE_KEY)!).tab).toBe('screening');
  });

  it('ignores a stored tab that does not exist', async () => {
    store.set(STORAGE_KEY, JSON.stringify({ version: 1, values: {}, tab: 'nope' }));
    const { initTabs } = await import('../tabs');
    initTabs();
    expect(tabPanels[0].classes.has('active')).toBe(true);
  });
});
