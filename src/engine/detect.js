import { TYPES } from './constants.js';

/**
 * Guesses the intended type, even for malformed input, so that errors can be specific.
 * Expects an uppercase string without whitespace.
 */
export function detectType(value) {
  if (/^[A-Z]{3}-?\d/.test(value) && value.length <= 10) return TYPES.LLPIN;
  if (/^[LU]\d/.test(value) || value.length >= 15) return TYPES.CIN;
  if (/^[A-Z]{3}-/.test(value)) return TYPES.LLPIN;
  return TYPES.UNKNOWN;
}
