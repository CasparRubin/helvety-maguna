import "@testing-library/jest-dom/vitest";

// Node 25+ defines a configurable localStorage getter that returns undefined
// unless --localstorage-file is set. jsdom does not replace that getter, so
// browser-environment tests see no Storage. Install an in-memory one.
if (typeof document !== "undefined" && typeof localStorage?.clear !== "function") {
  const store = new Map<string, string>();
  const memoryStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key) {
      const value = store.get(key);
      return value === undefined ? null : value;
    },
    key(index) {
      return [...store.keys()][index] ?? null;
    },
    removeItem(key) {
      store.delete(key);
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    enumerable: true,
    writable: true,
    value: memoryStorage,
  });
}

if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  } as typeof ResizeObserver;
}

if (typeof Element !== "undefined") {
  // Base UI ScrollArea calls getAnimations in jsdom; provide a no-op stub.
  if (typeof Element.prototype.getAnimations !== "function") {
    Element.prototype.getAnimations = () => [];
  }
  // Streamdown 2.6 code blocks call scrollTo in jsdom, which has no implementation.
  if (typeof Element.prototype.scrollTo !== "function") {
    Element.prototype.scrollTo = function scrollTo(): void {};
  }
}
