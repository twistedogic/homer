/**
 * Hand-rolled DOM stub. The app has no DOM test dependency, so the specs build the
 * elements they need themselves — this is the shape they all share.
 */
export interface StubElement {
  id: string;
  value: string;
  defaultValue: string;
  classes: Set<string>;
  classList: {
    toggle(name: string, on?: boolean): void;
    add(name: string): void;
    remove(name: string): void;
    contains(name: string): boolean;
  };
  addEventListener(type: string, fn: (event: any) => void): void;
  removeEventListener(type: string, fn: (event: any) => void): void;
  dispatchEvent(event: { type: string }): boolean;
}

export function stubEl(id: string, value = ''): StubElement {
  const classes = new Set<string>();
  const listeners: Record<string, ((event: any) => void)[]> = {};
  return {
    id,
    value,
    defaultValue: value,
    classes,
    classList: {
      toggle(name: string, on?: boolean) {
        if (on === undefined) {
          classes.has(name) ? classes.delete(name) : classes.add(name);
        } else if (on) classes.add(name);
        else classes.delete(name);
      },
      add(name: string) { classes.add(name); },
      remove(name: string) { classes.delete(name); },
      contains(name: string) { return classes.has(name); },
    },
    addEventListener(type: string, fn: (event: any) => void) {
      if (!listeners[type]) listeners[type] = [];
      listeners[type].push(fn);
    },
    removeEventListener(type: string, fn: (event: any) => void) {
      listeners[type] = (listeners[type] || []).filter(f => f !== fn);
    },
    dispatchEvent(event: { type: string }) {
      (listeners[event && event.type] || []).forEach(fn => fn(event));
      return true;
    },
  };
}
