export const DEFAULT_VIEW = Object.freeze({
  status: 'all', type: 'all', state: 'all', listing: 'all', companyClass: 'all',
  duplicatesOnly: false, search: '', sortBy: 'line', direction: 'asc',
});

// Decoded values for one row. Unknown codes are kept only when the row is valid,
// so malformed text never appears as a filter option. LLPINs have none of these.
export function getFacets({ type, isValid, segments }) {
  if (type !== 'CIN' || !segments) return { state: '', listing: '', companyClass: '', year: '' };
  const { labels = {}, stateCode, companyClass, year } = segments;
  return {
    state: labels.state ?? (isValid ? stateCode : ''),
    listing: labels.listingStatus ?? '',
    companyClass: labels.companyClass ?? (isValid ? companyClass : ''),
    year: /^\d{4}$/.test(year) ? year : '',
  };
}

/** Dropdown options built only from values present in the results. */
export function getOptions(rows, key) {
  return [...new Set(rows.map((row) => getFacets(row)[key]).filter(Boolean))].sort();
}

const SORT_VALUES = {
  line: (row) => row.line,
  identifier: (row) => row.normalized,
  type: (row) => row.type,
  status: (row) => (row.isValid ? 'Valid' : 'Invalid'),
  state: (row) => getFacets(row).state,
  year: (row) => getFacets(row).year,
};

export function applyView(rows, view = {}) {
  const v = { ...DEFAULT_VIEW, ...view };
  const query = v.search.trim().toLowerCase();

  const filtered = rows.filter((row) => {
    const facets = getFacets(row);
    if (v.status !== 'all' && row.isValid !== (v.status === 'valid')) return false;
    if (v.type !== 'all' && row.type !== v.type) return false;
    if (['state', 'listing', 'companyClass'].some((k) => v[k] !== 'all' && facets[k] !== v[k])) return false;
    if (v.duplicatesOnly && !row.duplicate) return false;
    if (!query) return true;
    return [
      row.input, row.normalized, ...Object.values(facets),
      ...row.errors.map((e) => e.message), ...row.warnings.map((w) => w.message),
    ].join('\n').toLowerCase().includes(query);
  });

  const read = SORT_VALUES[v.sortBy] ?? SORT_VALUES.line;
  const sign = v.direction === 'desc' ? -1 : 1;
  return filtered.sort((a, b) => {
    const x = read(a);
    const y = read(b);
    // Rows without a value stay at the bottom in both directions.
    if (x === '' || y === '') return (x === '') - (y === '') || a.line - b.line;
    const order = typeof x === 'number' ? x - y : x.localeCompare(y);
    return order * sign || a.line - b.line;
  });
}