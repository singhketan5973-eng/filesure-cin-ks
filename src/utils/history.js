export const HISTORY_KEY = 'filesure-cin:history';
export const MAX_RECORDS = 1000;

// Reading the localStorage property itself can throw when storage is blocked.
const defaultStorage = () => {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
};

export function loadHistory(storage = defaultStorage()) {
  try {
    const records = JSON.parse(storage.getItem(HISTORY_KEY));
    return Array.isArray(records) ? records.filter((r) => r && typeof r.identifier === 'string') : [];
  } catch {
    return [];
  }
}

/** Adds validation results, newest first. Returns false if they could not be saved. */
export function saveToHistory(results, source, storage = defaultStorage()) {
  const checkedAt = new Date().toISOString();
  const records = results.map((result, index) => ({
    id: `${checkedAt}-${index}-${Math.random().toString(36).slice(2, 8)}`,
    identifier: result.normalized || String(result.input).trim(),
    type: result.type,
    isValid: result.isValid,
    source,
    checkedAt,
  }));
  try {
    const next = [...records, ...loadHistory(storage)].slice(0, MAX_RECORDS);
    storage.setItem(HISTORY_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

export function clearHistory(storage = defaultStorage()) {
  try {
    storage.removeItem(HISTORY_KEY);
    return true;
  } catch {
    return false;
  }
}
