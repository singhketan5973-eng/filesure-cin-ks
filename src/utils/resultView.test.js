import { describe, expect, it } from 'vitest';
import { validateBulk } from './bulk.js';
import { applyView, getOptions } from './resultView.js';

const rows = validateBulk([
  'L17110MH1973PLC019786', // 1
  'AAB-1234', // 2
  'U72200KA2009PTC049889', // 3
  'aab1234', // 4
  'hello', // 5
].join('\n'));
const lines = (view) => applyView(rows, view).map((r) => r.line);

describe('applyView', () => {
  it('returns everything by default without changing the source', () => {
    expect(lines()).toEqual([1, 2, 3, 4, 5]);
    lines({ direction: 'desc' });
    expect(rows.map((r) => r.line)).toEqual([1, 2, 3, 4, 5]);
  });

  it.each([
    [{ status: 'invalid' }, [5]],
    [{ type: 'LLPIN' }, [2, 4]],
    [{ state: 'Karnataka' }, [3]],
    [{ listing: 'Listed' }, [1]],
    [{ companyClass: 'Private Limited Company' }, [3]],
    [{ duplicatesOnly: true }, [2, 4]],
    [{ search: ' maharashtra ' }, [1]],
    [{ search: 'not recognised' }, [5]],
    [{ type: 'CIN', listing: 'Unlisted' }, [3]],
    [{ search: 'zzz' }, []],
  ])('filters by %j', (view, expected) => {
    expect(lines(view)).toEqual(expected);
  });

  it('sorts by year and keeps rows without one last', () => {
    expect(lines({ sortBy: 'year' })).toEqual([1, 3, 2, 4, 5]);
    expect(lines({ sortBy: 'year', direction: 'desc' })).toEqual([3, 1, 2, 4, 5]);
  });

  it('builds options only from the results', () => {
    expect(getOptions(rows, 'state')).toEqual(['Karnataka', 'Maharashtra']);
  });
});