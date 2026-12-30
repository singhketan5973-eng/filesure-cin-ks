import { useState } from 'react';
import { History, Trash2 } from 'lucide-react';
import { clearHistory, loadHistory } from '../utils/history.js';
import './HistoryPage.css';

export default function HistoryPage() {
  const [records, setRecords] = useState(() => loadHistory());
  const [message, setMessage] = useState('');

  const handleClear = () => {
    if (!window.confirm('Clear all validation history? This cannot be undone.')) return;
    if (clearHistory()) {
      setRecords([]);
      setMessage('');
    } else {
      setMessage('History could not be cleared. Check your browser storage settings.');
    }
  };

  return (
    <section id="history" className="card workspace" aria-labelledby="history-title">
      <div className="workspace__heading history__heading">
        <div>
          <h2 id="history-title">Validation History</h2>
          <p>{records.length} saved in this browser.</p>
        </div>
        <button type="button" className="history__clear" onClick={handleClear} disabled={!records.length}>
          <Trash2 size={16} aria-hidden="true" /> Clear history
        </button>
      </div>

      {message && <p className="history__message" role="alert">{message}</p>}

      {records.length === 0 ? (
        <div className="placeholder">
          <History size={32} aria-hidden="true" />
          <h3>No validation history yet</h3>
          <p>Single and bulk results will appear here.</p>
        </div>
      ) : (
        <div className="history__scroll">
          <table className="history__table">
            <thead>
              <tr>
                <th scope="col">Identifier</th>
                <th scope="col">Type</th>
                <th scope="col">Status</th>
                <th scope="col">Source</th>
                <th scope="col">Checked at</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id}>
                  <td><code>{record.identifier}</code></td>
                  <td>{record.type}</td>
                  <td className={record.isValid ? 'history__valid' : 'history__invalid'}>
                    {record.isValid ? 'Valid' : 'Invalid'}
                  </td>
                  <td>{record.source === 'bulk' ? 'Bulk' : 'Single'}</td>
                  <td>{new Date(record.checkedAt).toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
