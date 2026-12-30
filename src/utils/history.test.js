import { describe, expect, it } from 'vitest';
import { HISTORY_KEY, MAX_RECORDS, clearHistory, loadHistory, saveToHistory } from './history.js';

const fakeStorage = () => {
  const data = new Map();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
    removeItem: (key) => data.delete(key),
  };
};
const result = (normalized) => ({ input: normalized, normalized, type: 'LLPIN', isValid: true });

describe('validation history', () => {
  it('saves newest first and keeps batch order', () => {
    const storage = fakeStorage();
    saveToHistory([result('AAA-0001')], 'single', storage);
    saveToHistory([result('AAA-0002'), result('AAA-0003')], 'bulk', storage);
    expect(loadHistory(storage).map((r) => r.identifier)).toEqual(['AAA-0002', 'AAA-0003', 'AAA-0001']);
    expect(loadHistory(storage)[0]).toMatchObject({ type: 'LLPIN', isValid: true, source: 'bulk' });
  });

  it('caps the number of records', () => {
    const storage = fakeStorage();
    saveToHistory(Array(MAX_RECORDS + 5).fill(result('AAA-0001')), 'bulk', storage);
    expect(loadHistory(storage)).toHaveLength(MAX_RECORDS);
  });

  it('clears', () => {
    const storage = fakeStorage();
    saveToHistory([result('AAA-0001')], 'single', storage);
    expect(clearHistory(storage)).toBe(true);
    expect(loadHistory(storage)).toEqual([]);
  });

  it.each(['not json', '{}', 'null', '[null]'])('ignores bad stored data %j', (value) => {
    const storage = fakeStorage();
    storage.setItem(HISTORY_KEY, value);
    expect(loadHistory(storage)).toEqual([]);
  });

  it('does not throw when storage is unavailable', () => {
    expect(loadHistory(null)).toEqual([]);
    expect(saveToHistory([result('AAA-0001')], 'single', null)).toBe(false);
    expect(clearHistory(null)).toBe(false);
  });
});
