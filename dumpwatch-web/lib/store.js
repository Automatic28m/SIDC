// Demo storage: everything stays in this browser, under the same keys as the HTML demo.
export const KEYS = { home: 'dumpwatch-home', reports: 'dumpwatch-reports', labs: 'dumpwatch-labs', demo: 'dumpwatch-demo' };

export function read(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    if (value === null || (Array.isArray(fallback) && !Array.isArray(value))) return fallback;
    return value;
  } catch {
    return fallback;
  }
}

export function write(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
