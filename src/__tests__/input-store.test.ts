import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { STORAGE_KEY } from '../input-store';

const KEY = STORAGE_KEY;

function mockStorage() {
  const data = new Map<string, string>();
  return {
    data,
    getItem: vi.fn((k: string) => data.get(k) ?? null),
    setItem: vi.fn((k: string, v: string) => { data.set(k, v); }),
    removeItem: vi.fn((k: string) => { data.delete(k); }),
    clear: vi.fn(() => data.clear()),
  };
}

let storage: ReturnType<typeof mockStorage>;

/** Window stub: the store registers its flush listeners at import time. */
function stubWindow() {
  const handlers: Record<string, () => void> = {};
  (globalThis as any).window = {
    addEventListener: (type: string, fn: () => void) => { handlers[type] = fn; },
  };
  return { handlers, fire: (type: string) => handlers[type]?.() };
}

/** Document stub: carries the visibility state the flush reads. */
function stubDocument(visibilityState: string) {
  (globalThis as any).document = { visibilityState };
}

beforeEach(() => {
  storage = mockStorage();
  (globalThis as any).localStorage = storage;
  vi.resetModules();
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  delete (globalThis as any).window;
  delete (globalThis as any).document;
});

describe('input store', () => {
  it('returns null when nothing is stored', async () => {
    const { loadPersisted } = await import('../input-store');
    expect(loadPersisted()).toBeNull();
  });

  it('returns null for invalid JSON', async () => {
    storage.setItem(KEY, '{not json');
    const { loadPersisted } = await import('../input-store');
    expect(loadPersisted()).toBeNull();
  });

  it('returns null for an unsupported version', async () => {
    storage.setItem(KEY, JSON.stringify({ version: 2, values: { price: 4.2 }, tab: 'screening' }));
    const { loadPersisted } = await import('../input-store');
    expect(loadPersisted()).toBeNull();
  });

  it('round-trips a valid payload', async () => {
    storage.setItem(KEY, JSON.stringify({ version: 1, values: { price: 4.2 }, tab: 'screening' }));
    const { loadPersisted } = await import('../input-store');
    const loaded = loadPersisted();
    expect(loaded?.values.price).toBe(4.2);
    expect(loaded?.tab).toBe('screening');
  });

  it('ignores stored values that are not finite numbers', async () => {
    storage.setItem(KEY, JSON.stringify({ version: 1, values: { price: '4.2', size: null, rentSqft: 210 }, tab: 'calculator' }));
    const { loadPersisted } = await import('../input-store');
    const loaded = loadPersisted();
    expect(loaded?.values.price).toBeUndefined();
    expect(loaded?.values.size).toBeUndefined();
    expect(loaded?.values.rentSqft).toBe(210);
  });

  it('parses the stored payload once per session', async () => {
    storage.setItem(KEY, JSON.stringify({ version: 1, values: { price: 4.2 }, tab: 'screening' }));
    const { loadPersisted } = await import('../input-store');
    expect(loadPersisted()?.values.price).toBe(4.2);
    expect(storage.getItem).toHaveBeenCalledTimes(1);

    storage.setItem(KEY, JSON.stringify({ version: 1, values: { price: 9.9 }, tab: 'calculator' }));
    expect(loadPersisted()?.values.price).toBe(4.2);
    expect(storage.getItem).toHaveBeenCalledTimes(1);
  });

  it('debounces writes: two edits in one tick produce a single write', async () => {
    const { setValue } = await import('../input-store');
    setValue('price', 4.2);
    setValue('size', 210);
    expect(storage.setItem).not.toHaveBeenCalled();

    vi.advanceTimersByTime(300);
    expect(storage.setItem).toHaveBeenCalledTimes(1);

    const payload = JSON.parse(storage.data.get(KEY)!);
    expect(payload.version).toBe(1);
    expect(payload.values.price).toBe(4.2);
    expect(payload.values.size).toBe(210);
  });

  it('flushes a pending write immediately', async () => {
    const { setValue, flushStore } = await import('../input-store');
    setValue('price', 5);
    expect(storage.setItem).not.toHaveBeenCalled();

    flushStore();
    expect(storage.setItem).toHaveBeenCalledTimes(1);
    expect(JSON.parse(storage.data.get(KEY)!).values.price).toBe(5);
  });

  it('flushes a pending write when the page is unloaded', async () => {
    const win = stubWindow();
    const { setValue } = await import('../input-store');
    setValue('price', 5);
    expect(storage.setItem).not.toHaveBeenCalled();

    win.fire('pagehide');
    expect(storage.setItem).toHaveBeenCalledTimes(1);
    expect(JSON.parse(storage.data.get(KEY)!).values.price).toBe(5);
  });

  it('flushes a pending write when the page becomes hidden', async () => {
    const win = stubWindow();
    stubDocument('hidden');
    const { setValue } = await import('../input-store');
    setValue('price', 5);

    win.fire('visibilitychange');
    expect(storage.setItem).toHaveBeenCalledTimes(1);
    expect(JSON.parse(storage.data.get(KEY)!).values.price).toBe(5);
  });

  it('does not flush while the page is visible', async () => {
    const win = stubWindow();
    stubDocument('visible');
    const { setValue } = await import('../input-store');
    setValue('price', 5);

    win.fire('visibilitychange');
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it('writes the whole scenario: every shared value plus the tab', async () => {
    const { seedStore, setTab, flushStore } = await import('../input-store');
    const values = {
      price: 3.5, size: 200, rentSqft: 40, managementFee: 5, mortgageRate: 3.5,
      apprecRate: 3, rentApprecRate: 2, discountRate: 7, propertyTaxRate: 15,
      monthsRenters: 11, capex: 300,
    };
    seedStore(values);
    setTab('screening');
    flushStore();

    const payload = JSON.parse(storage.data.get(KEY)!);
    expect(Object.keys(payload.values).sort()).toEqual(Object.keys(values).sort());
    expect(payload.tab).toBe('screening');
  });
});
