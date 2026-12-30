import { TYPES } from './constants.js';
import { validateCin } from './cin.js';
import { detectType } from './detect.js';
import { issue } from './issues.js';
import { validateLlpin } from './llpin.js';

const result = (input, normalized, type, { errors = [], warnings = [], segments = null }) => ({
  input, normalized, type, isValid: errors.length === 0, errors, warnings, segments,
});

export function validateIdentifier(input, options) {
  if (input != null && typeof input !== 'string') {
    return result(input, '', TYPES.UNKNOWN, {
      errors: [issue('NOT_A_STRING', 'The identifier must be provided as text.')],
    });
  }

  const trimmed = (input ?? '').trim();
  if (!trimmed) {
    return result(input, '', TYPES.UNKNOWN, {
      errors: [issue('EMPTY_INPUT', 'Enter a CIN or LLPIN.')],
    });
  }

  // ASCII-only uppercasing: characters such as "ſ" must not turn into valid letters.
  const upper = trimmed.replace(/[a-z]/g, (c) => c.toUpperCase());
  const compact = upper.replace(/[\s\u200B-\u200D\u2060]/g, '');
  const type = detectType(compact);
  const errors = [];
  const warnings = [];

  if (compact !== upper) {
    errors.push(issue('CONTAINS_WHITESPACE', 'Remove the spaces or hidden characters inside the identifier.'));
  }
  if (/[a-z]/.test(trimmed)) {
    warnings.push(issue('LOWERCASE_CONVERTED', 'Lowercase letters were converted to uppercase.'));
  }

  // Only the standard LLPIN hyphen (AAA-1234) is allowed.
  const value = compact.replace(/^([A-Z]{3})-(?=[^-]*$)/, type === TYPES.LLPIN ? '$1' : '$&');

  const invalid = [...new Set(value.match(/[^A-Z0-9]/gu) ?? [])];
  if (invalid.length) {
    errors.push(issue('INVALID_CHARACTERS',
      `Contains characters that are not allowed: ${invalid.map((c) => `"${c}"`).join(', ')}.`));
    return result(input, compact, type, { errors, warnings });
  }

  if (type === TYPES.UNKNOWN) {
    errors.push(issue('UNKNOWN_FORMAT',
      'Not recognised as a CIN (21 characters, starting with L or U) or an LLPIN (3 letters and 4 digits).'));
    return result(input, value, type, { errors, warnings });
  }

  const checked = type === TYPES.CIN ? validateCin(value, options) : validateLlpin(value);
  const normalized = type === TYPES.LLPIN && checked.segments && !checked.errors.length
    ? `${checked.segments.prefix}-${checked.segments.number}`
    : value;

  return result(input, normalized, type, {
    errors: [...errors, ...checked.errors],
    warnings: [...warnings, ...checked.warnings],
    segments: checked.segments,
  });
}
