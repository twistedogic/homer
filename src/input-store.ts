import type { SharedKey } from './shared-state';

export const STORAGE_KEY = 'homer-inputs-v1';

export interface PersistedInputs {
  version: 1;
  values: Partial<Record<SharedKey, number>>;
  tab: string;
}

const DEBOUNCE_MS = 300;

const snapshot: { values: Partial<Record<SharedKey, number>>; tab: string } = {
  values: {},
  tab: 'calculator',
};

let timer: ReturnType<typeof setTimeout> | null = null;
/** The parsed payload, cached after the first read: the store is parsed once per session. */
let cached: PersistedInputs | null | undefined;

function hasStorage(): boolean {
  return typeof localStorage !== 'undefined';
}

/** The stored payload, or null when it is missing, corrupt, or a version we do not know. */
export function loadPersisted(): PersistedInputs | null {
  if (cached !== undefined) return cached;
  cached = readPersisted();
  return cached;
}

function readPersisted(): PersistedInputs | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) return null;
    const values: Partial<Record<SharedKey, number>> = {};
    const stored = (parsed as { values?: unknown }).values;
    if (stored && typeof stored === 'object') {
      for (const [key, value] of Object.entries(stored)) {
        if (typeof value === 'number' && isFinite(value)) values[key as SharedKey] = value;
      }
    }
    const tab = (parsed as { tab?: unknown }).tab;
    return { version: 1, values, tab: typeof tab === 'string' ? tab : 'calculator' };
  } catch {
    return null;
  }
}

/** Seed the snapshot with a complete scenario. No write — the next edit or tab switch persists it. */
export function seedStore(values: Partial<Record<SharedKey, number>>): void {
  snapshot.values = { ...values };
}

export function setValue(key: SharedKey, value: number): void {
  snapshot.values[key] = value;
  scheduleWrite();
}

export function setTab(tab: string): void {
  snapshot.tab = tab;
  scheduleWrite();
}

/** Write immediately if a debounced write is pending (tab close, navigation). */
export function flushStore(): void {
  if (timer === null) return;
  clearTimeout(timer);
  timer = null;
  writeNow();
}

function scheduleWrite(): void {
  if (!hasStorage()) return;
  if (timer !== null) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    writeNow();
  }, DEBOUNCE_MS);
}

function writeNow(): void {
  if (!hasStorage()) return;
  try {
    const payload: PersistedInputs = { version: 1, values: snapshot.values, tab: snapshot.tab };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Storage full or blocked — the app still works, the values just do not survive a reload.
  }
}

/** A hidden page may never fire `pagehide` — flush the pending write there too. */
function flushWhenHidden(): void {
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') flushStore();
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flushStore);
  // The visibilitychange event is fired at the document; a capture listener on the
  // window still sees it on the way down.
  window.addEventListener('visibilitychange', flushWhenHidden, true);
}
