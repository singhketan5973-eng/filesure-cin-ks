import { describe, expect, it } from 'vitest';
import { TYPES, validateIdentifier } from './index.js';

const CIN = 'L17110MH1973PLC019786';
const check = (input) => validateIdentifier(input, { currentYear: 2026 });
const codes = (input) => check(input).errors.map((e) => e.code);

describe('valid identifiers', () => {
  it('validates and decodes a CIN', () => {
    const r = check(CIN);
    expect(r).toMatchObject({ type: TYPES.CIN, isValid: true, warnings: [] });
    expect(r.segments).toMatchObject({ year: '1973', registrationNumber: '019786' });
    expect(r.segments.labels).toEqual({
      listingStatus: 'Listed', state: 'Maharashtra', companyClass: 'Public Limited Company',
    });
  });

  it.each(['AAB-1234', 'AAB1234', ' aab-1234 '])('accepts LLPIN %j', (input) => {
    expect(check(input)).toMatchObject({ type: TYPES.LLPIN, isValid: true, normalized: 'AAB-1234' });
  });

  it('trims and uppercases, with a warning', () => {
    const r = check(`\t${CIN.toLowerCase()}\n`);
    expect(r).toMatchObject({ isValid: true, normalized: CIN });
    expect(r.warnings[0].code).toBe('LOWERCASE_CONVERTED');
  });

  it('warns, without failing, on unlisted state and class codes', () => {
    const r = check('U17110ZZ1973XYZ019786');
    expect(r.isValid).toBe(true);
    expect(r.warnings.map((w) => w.code)).toEqual(['UNRECOGNISED_STATE', 'UNRECOGNISED_CLASS']);
  });
});

describe('invalid identifiers', () => {
  it.each(['', '   ', null, undefined])('rejects empty input %j', (input) => {
    expect(codes(input)).toEqual(['EMPTY_INPUT']);
  });

  it.each([
    [12345, 'NOT_A_STRING'],
    [CIN.slice(0, 20), 'INVALID_LENGTH'],
    [`${CIN}1`, 'INVALID_LENGTH'],
    ['AAB-123', 'INVALID_LENGTH'],
    ['AAB-12345', 'INVALID_LENGTH'],
    ['L17110 MH1973PLC019786', 'CONTAINS_WHITESPACE'],
    ['AAB\u200B1234', 'CONTAINS_WHITESPACE'],
    ['L17110MH1973PLC01978#', 'INVALID_CHARACTERS'],
    ['AAB--1234', 'INVALID_CHARACTERS'],
    ['AA-B1234', 'INVALID_CHARACTERS'],
    ['L17110MH1973-PLC019786', 'INVALID_CHARACTERS'],
    ['hello', 'UNKNOWN_FORMAT'],
    ['1234567', 'UNKNOWN_FORMAT'],
  ])('rejects %j with %s', (input, code) => {
    expect(codes(input)).toContain(code);
  });

  it.each([
    ['X17110MH1973PLC019786', 'listingStatus'],
    ['L1711AMH1973PLC019786', 'industryCode'],
    ['L17110M11973PLC019786', 'stateCode'],
    ['L17110MH19A3PLC019786', 'year'],
    ['L17110MH1973PL1019786', 'companyClass'],
    ['L17110MH1973PLC01978A', 'registrationNumber'],
    ['AAB12C4', 'number'],
  ])('pinpoints the bad segment in %s', (input, segment) => {
    expect(check(input).errors.map((e) => e.segment)).toEqual([segment]);
  });

  it.each(['1849', '2027'])('rejects year %s', (year) => {
    expect(codes(CIN.replace('1973', year))).toEqual(['YEAR_OUT_OF_RANGE']);
  });
});
