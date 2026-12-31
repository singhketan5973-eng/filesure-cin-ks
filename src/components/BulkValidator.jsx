import { useState } from 'react';
import { Download, ListChecks, RotateCcw } from 'lucide-react';
import { MAX_ENTRIES, parseLines, summarize, toCsv, validateBulk } from '../utils/bulk.js';
import './BulkValidator.css';
import { saveToHistory } from '../utils/history.js';
import ResultFilters from './ResultFilters.jsx';
import { DEFAULT_VIEW, applyView } from '../utils/resultView.js';

export default function BulkValidator({ onStatsChange }) {
  const [text, setText] = useState('');
  const [rows, setRows] = useState([]);
  const [message, setMessage] = useState('');
  const count = parseLines(text).length;
  const duplicates = rows.filter((row) => row.duplicate).length;
  const [view, setView] = useState(DEFAULT_VIEW);
  const visible = applyView(rows, view);

  const update = (nextRows, nextMessage = '') => {
    setRows(nextRows);
    setMessage(nextMessage);
    setView(DEFAULT_VIEW);
    onStatsChange(summarize(nextRows));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!count) return update([], 'Enter at least one CIN or LLPIN.');
    if (count > MAX_ENTRIES) return update([], `Validate up to ${MAX_ENTRIES} entries at a time.`);
    const nextRows = validateBulk(text);
saveToHistory(nextRows, 'bulk');
return update(nextRows);
  };

  const handleExport = () => {
    try {
      // The BOM helps Excel read the file as UTF-8.
      const blob = new Blob(['\uFEFF', toCsv(rows)], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'filesure-validation-results.csv';
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error(error);
      setMessage('The CSV could not be exported. Please try again.');
    }
  };

  return (
    <section id="bulk" className="card workspace" aria-labelledby="bulk-title">
      <div className="workspace__heading">
        <h2 id="bulk-title">Bulk validation</h2>
        <p>Enter one CIN or LLPIN per line. Empty lines are ignored.</p>
      </div>

      <div className="workspace__body">
        <form onSubmit={handleSubmit} noValidate>
          <div className="field__top">
            <label htmlFor="bulk-input">Identifiers</label>
            <span className="type-badge">{count} {count === 1 ? 'entry' : 'entries'}</span>
          </div>
          <textarea
            id="bulk-input"
            className="field__input bulk__input"
            rows={7}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              update([]);
            }}
            placeholder={'L17110MH1973PLC019786\nAAB-1234'}
            spellCheck="false"
          />
          <div className="bulk__actions">
            <button type="submit" className="button button--primary">
              <ListChecks size={18} aria-hidden="true" /> Validate all
            </button>
            <button type="button" className="button" disabled={!rows.length} onClick={handleExport}>
              <Download size={18} aria-hidden="true" /> Export CSV
            </button>
            <button type="button" className="button" disabled={!text} onClick={() => { setText(''); update([]); }}>
              <RotateCcw size={18} aria-hidden="true" /> Clear
            </button>
          </div>
          {message && <p className="field__message" role="alert">{message}</p>}
        </form>

        <p className="bulk__summary" role="status">
          {rows.length > 0 && `${rows.length} checked, ${duplicates} flagged as duplicates.`}
        </p>
        {rows.length > 0 && (
  <ResultFilters
    view={view}
    onChange={setView}
    onReset={() => setView(DEFAULT_VIEW)}
    shown={visible.length}
    total={rows.length}
  />
)}

        {rows.length > 0 && (
          <ul className="bulk__list">
            {visible.map((row) => (
              <li key={row.line} className="bulk__row">
                <div className="bulk__head">
                  <span className="bulk__line">Line {row.line}</span>
                  <code>{row.normalized}</code>
                  <span>{row.type}</span>
                  <span className={`pill pill--${row.isValid ? 'valid' : 'invalid'}`}>
                    {row.isValid ? 'Valid' : 'Invalid'}
                  </span>
                  {row.duplicate && <span className="pill pill--duplicate">{row.duplicate}</span>}
                </div>
                {row.errors.map((e) => (
                  <p key={`${e.code}-${e.segment}`} className="bulk__error">Error: {e.message}</p>
                ))}
                {row.warnings.map((w) => (
                  <p key={w.code} className="bulk__warning">Warning: {w.message}</p>
                ))}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}