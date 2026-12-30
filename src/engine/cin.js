import { COMPANY_CLASSES, LISTING_STATUS, MIN_INCORPORATION_YEAR, STATE_CODES } from './constants.js';
import { issue } from './issues.js';

export const CIN_LENGTH = 21;

const SEGMENTS = [
  { key: 'listingStatus', label: 'Listing status', start: 0, end: 1, pattern: /^[LU]$/, rule: 'L or U' },
  { key: 'industryCode', label: 'Industry code', start: 1, end: 6, pattern: /^\d{5}$/, rule: '5 digits' },
  { key: 'stateCode', label: 'State code', start: 6, end: 8, pattern: /^[A-Z]{2}$/, rule: '2 letters' },
  { key: 'year', label: 'Year of incorporation', start: 8, end: 12, pattern: /^\d{4}$/, rule: '4 digits' },
  { key: 'companyClass', label: 'Company class', start: 12, end: 15, pattern: /^[A-Z]{3}$/, rule: '3 letters' },
  { key: 'registrationNumber', label: 'Registration number', start: 15, end: 21, pattern: /^\d{6}$/, rule: '6 digits' },
];

/** Expects an uppercase string with no whitespace or special characters. */
export function validateCin(value, { currentYear = new Date().getFullYear() } = {}) {
  if (value.length !== CIN_LENGTH) {
    return {
      errors: [issue('INVALID_LENGTH', `A CIN must be ${CIN_LENGTH} characters; received ${value.length}.`)],
      warnings: [],
      segments: null,
    };
  }

  const errors = [];
  const warnings = [];
  const segments = {};

  for (const { key, label, start, end, pattern, rule } of SEGMENTS) {
    const part = value.slice(start, end);
    segments[key] = part;
    if (!pattern.test(part)) {
      const position = end - start === 1 ? `position ${end}` : `positions ${start + 1}-${end}`;
      errors.push(issue('INVALID_SEGMENT', `${label} (${position}) must be ${rule}; found "${part}".`, key));
    }
  }

  const year = Number(segments.year);
  if (/^\d{4}$/.test(segments.year) && (year < MIN_INCORPORATION_YEAR || year > currentYear)) {
    errors.push(issue('YEAR_OUT_OF_RANGE',
      `Year of incorporation must be between ${MIN_INCORPORATION_YEAR} and ${currentYear}; found ${year}.`, 'year'));
  }

  const { stateCode, companyClass, listingStatus } = segments;
  if (/^[A-Z]{2}$/.test(stateCode) && !STATE_CODES[stateCode]) {
    warnings.push(issue('UNRECOGNISED_STATE', `State code "${stateCode}" is not in the known list.`, 'stateCode'));
  }
  if (/^[A-Z]{3}$/.test(companyClass) && !COMPANY_CLASSES[companyClass]) {
    warnings.push(issue('UNRECOGNISED_CLASS', `Company class "${companyClass}" is not in the known list.`, 'companyClass'));
  }

  segments.labels = {
    listingStatus: LISTING_STATUS[listingStatus] ?? null,
    state: STATE_CODES[stateCode] ?? null,
    companyClass: COMPANY_CLASSES[companyClass] ?? null,
  };

  return { errors, warnings, segments };
}
