import { issue } from './issues.js';

export const LLPIN_LENGTH = 7;

/** Expects 3 letters + 4 digits, uppercase, with the hyphen already removed. */
export function validateLlpin(value) {
  if (value.length !== LLPIN_LENGTH) {
    return {
      errors: [issue('INVALID_LENGTH',
        `An LLPIN must be ${LLPIN_LENGTH} characters (excluding the hyphen); received ${value.length}.`)],
      warnings: [],
      segments: null,
    };
  }

  const errors = [];
  const prefix = value.slice(0, 3);
  const number = value.slice(3);
  if (!/^[A-Z]{3}$/.test(prefix)) {
    errors.push(issue('INVALID_SEGMENT', `Positions 1-3 must be letters; found "${prefix}".`, 'prefix'));
  }
  if (!/^\d{4}$/.test(number)) {
    errors.push(issue('INVALID_SEGMENT', `Positions 4-7 must be digits; found "${number}".`, 'number'));
  }
  return { errors, warnings: [], segments: { prefix, number } };
}
