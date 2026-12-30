import { describe, expect, it } from 'vitest';
import { MAX_ENTRIES, parseLines, summarize, toCsv, validateBulk } from './bulk.js';

const CIN = 'L17110MH1973PLC019786';
const HEADER = '"Line","Input","Normalized","Type","Status","Duplicate","Errors","Warnings"';

describe('parseLines', () => {
  it('skips blank lines and keeps original line numbers and text', () => {
    expect(parseLines(`\n  ${CIN}  \n \t \nAAB-1234\n`)).toEqual([
      { input: `  ${CIN}  `, line: 2 },
      { input: 'AAB-1234', line: 4 },
    ]);
  });

  it.each(['\n', '\r\n', '\r'])('splits on %j', (newline) => {
    expect(parseLines(['a', 'b'].join(newline)).map((r) => r.line)).toEqual([1, 2]);
  });

  it.each(['', '   ', '\n\r\n\t'])('returns nothing for %j', (text) => {
    expect(parseLines(text)).toEqual([]);
  });
});

describe('validateBulk', () => {
  it('validates CINs and LLPINs individually', () => {
    const rows = validateBulk(`${CIN}\nAAB1234\nhello`);
    expect(rows.map((r) => [r.type, r.isValid])).toEqual([
      ['CIN', true], ['LLPIN', true], ['UNKNOWN', false],
    ]);
    expect(rows[1].normalized).toBe('AAB-1234');
    expect(rows[2].errors[0].code).toBe('UNKNOWN_FORMAT');
    expect(rows.every((r) => r.duplicate === '')).toBe(true);
  });

  it('flags CIN duplicates regardless of case and outer whitespace', () => {
    const rows = validateBulk(`${CIN}\n\n  ${CIN.toLowerCase()}  `);
    expect(rows.map((r) => r.duplicate)).toEqual(['Repeated on line 3', 'Duplicate of line 1']);
  });

  it('flags LLPIN duplicates regardless of case and hyphen', () => {
    const rows = validateBulk('AAB-1234\naab1234\nAab-1234');
    expect(rows.map((r) => r.duplicate)).toEqual([
      'Repeated on line 2, 3', 'Duplicate of line 1', 'Duplicate of line 1',
    ]);
  });
});

describe('summarize', () => {
  it('counts every entry, including duplicates', () => {
    const rows = validateBulk('AAB-1234\naab1234\nhello');
    expect(summarize(rows)).toEqual({ total: 3, valid: 2, invalid: 1 });
  });

  it('returns zeros for no rows', () => {
    expect(summarize([])).toEqual({ total: 0, valid: 0, invalid: 0 });
  });
});

describe('toCsv', () => {
  const linesOf = (text) => toCsv(validateBulk(text)).split('\r\n');

  it('writes only the header when there are no rows', () => {
    expect(toCsv([])).toBe(HEADER);
  });

  it('writes one CRLF-separated record per entry', () => {
    const lines = linesOf('AAB1234\nAAB-1234');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe(HEADER);
    expect(lines[1]).toBe('"1","AAB1234","AAB-1234","LLPIN","Valid","Repeated on line 2","",""');
  });

  it('keeps commas inside a cell and doubles quotes', () => {
    expect(linesOf('a,"b"')[1].startsWith('"1","a,""b""",')).toBe(true);
  });

  it.each(['=1+1', '+1', '-1', '@SUM(A1)', '   =1+1'])('neutralises the formula %j', (input) => {
    expect(linesOf(input)[1]).toContain(`"1","'${input}",`);
  });

  it('leaves safe values unprefixed', () => {
    expect(linesOf(CIN)[1]).not.toContain("\"'");
  });
});

describe('entry limit', () => {
  const list = (count) => Array(count).fill('AAB-1234').join('\n');

  it('is 1,000', () => {
    expect(MAX_ENTRIES).toBe(1000);
  });

  it('does not count blank lines towards the limit', () => {
    expect(parseLines(`${list(MAX_ENTRIES)}\n\n  \n`)).toHaveLength(MAX_ENTRIES);
  });

  it('exposes an over-limit count without silently truncating', () => {
    expect(parseLines(list(MAX_ENTRIES + 1)).length).toBeGreaterThan(MAX_ENTRIES);
  });
});