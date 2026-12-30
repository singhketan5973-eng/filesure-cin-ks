import { TYPES, validateIdentifier } from '../engine/index.js';

export const MAX_ENTRIES = 1000;

export function parseLines(text) {
  return text
    .split(/\r\n|\r|\n/)
    .map((input, index) => ({ input, line: index + 1 }))
    .filter(({ input }) => input.trim());
}

function safeValidate(input) {
  try {
    return validateIdentifier(input);
  } catch (error) {
    console.error(error);
    return {
      input, normalized: input.trim(), type: TYPES.UNKNOWN, isValid: false, segments: null, warnings: [],
      errors: [{ code: 'UNEXPECTED', message: 'This entry could not be validated.' }],
    };
  }
}

export function validateBulk(text) {
  const rows = parseLines(text).map(({ input, line }) => ({ ...safeValidate(input), line }));

  const linesByValue = new Map();
  for (const row of rows) {
    const lines = linesByValue.get(row.normalized) ?? [];
    lines.push(row.line);
    linesByValue.set(row.normalized, lines);
  }

  return rows.map((row) => {
    const lines = linesByValue.get(row.normalized);
    let duplicate = '';
    if (lines.length > 1) {
      duplicate = row.line === lines[0]
        ? `Repeated on line ${lines.slice(1).join(', ')}`
        : `Duplicate of line ${lines[0]}`;
    }
    return { ...row, duplicate };
  });
}

export function summarize(rows) {
  const valid = rows.filter((row) => row.isValid).length;
  return { total: rows.length, valid, invalid: rows.length - valid };
}

function csvCell(value) {
  let text = String(value);
  // Stops spreadsheet apps from running pasted input as a formula.
  if (/^\s*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function toCsv(rows) {
  const header = ['Line', 'Input', 'Normalized', 'Type', 'Status', 'Duplicate', 'Errors', 'Warnings'];
  const body = rows.map((row) => [
    row.line, row.input, row.normalized, row.type,
    row.isValid ? 'Valid' : 'Invalid',
    row.duplicate,
    row.errors.map((e) => e.message).join(' | '),
    row.warnings.map((w) => w.message).join(' | '),
  ]);
  return [header, ...body].map((cells) => cells.map(csvCell).join(',')).join('\r\n');
}