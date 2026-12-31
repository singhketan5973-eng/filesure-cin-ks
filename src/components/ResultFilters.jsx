import { RotateCcw, Search } from 'lucide-react';
import './ResultFilters.css';

export default function ResultFilters({ view, onChange, onReset, shown, total }) {
  const set = (key) => (event) => onChange({ ...view, [key]: event.target.value });

  return (
    <div className="filters">
      <div className="filters__bar">
        <label className="filters__search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={view.search}
            onChange={set('search')}
            placeholder="Search results..."
            aria-label="Search results"
          />
        </label>
        <select className="filters__control" value={view.status} onChange={set('status')} aria-label="Status">
          <option value="all">All statuses</option>
          <option value="valid">Valid</option>
          <option value="invalid">Invalid</option>
        </select>
        <select className="filters__control" value={view.type} onChange={set('type')} aria-label="Type">
          <option value="all">All types</option>
          <option value="CIN">CIN</option>
          <option value="LLPIN">LLPIN</option>
          <option value="UNKNOWN">Unknown</option>
        </select>
        <button
          type="button"
          className="filters__control filters__toggle"
          aria-pressed={view.duplicatesOnly}
          onClick={() => onChange({ ...view, duplicatesOnly: !view.duplicatesOnly })}
        >
          Duplicates only
        </button>
        <button type="button" className="filters__control" onClick={onReset}>
          <RotateCcw size={16} aria-hidden="true" /> Reset filters
        </button>
      </div>
      <p className="filters__count" role="status">
        {shown === 0 ? 'No results match these filters.' : `${shown} of ${total} results displayed`}
      </p>
    </div>
  );
}