import { useRef, useState } from 'react';
import { CircleCheck, CircleX, RotateCcw, ScanLine, TriangleAlert } from 'lucide-react';
import { TYPES, validateIdentifier } from '../engine/index.js';
import './ValidationWorkspace.css';
import { saveToHistory } from '../utils/history.js';

// [segment key, display name, key in segments.labels]
const SEGMENT_FIELDS = {
  [TYPES.CIN]: [
    ['listingStatus', 'Listing status', 'listingStatus'],
    ['industryCode', 'Industry code'],
    ['stateCode', 'State', 'state'],
    ['year', 'Year of incorporation'],
    ['companyClass', 'Company class', 'companyClass'],
    ['registrationNumber', 'Registration number'],
  ],
  [TYPES.LLPIN]: [
    ['prefix', 'Letter prefix'],
    ['number', 'Number'],
  ],
};

function IssueList({ title, issues, tone, icon: Icon }) {
  if (!issues.length) return null;
  return (
    <div className={`issues issues--${tone}`}>
      <h4>{title}</h4>
      <ul>
        {issues.map((item) => (
          <li key={`${item.code}-${item.segment ?? ''}`}>
            <Icon size={16} aria-hidden="true" />
            <span>{item.message}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Segments({ type, segments, errors }) {
  const badKeys = new Set(errors.map((error) => error.segment));
  return (
    <div>
      <h4 className="result__subtitle">Decoded segments</h4>
      <dl className="segments">
        {SEGMENT_FIELDS[type].map(([key, name, labelKey]) => (
          <div key={key} className={`segment ${badKeys.has(key) ? 'segment--invalid' : ''}`}>
            <dt>{name}</dt>
            <dd>
              <code>{segments[key]}</code>
              {labelKey && segments.labels?.[labelKey] && <span>{segments.labels[labelKey]}</span>}
              {badKeys.has(key) && <span>Invalid</span>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Result({ result }) {
  const { isValid, type, normalized, errors, warnings, segments } = result;
  const StatusIcon = isValid ? CircleCheck : CircleX;
  const typeName = type === TYPES.UNKNOWN ? 'identifier' : type;

  return (
    <div className="result">
      <div className={`result__banner result__banner--${isValid ? 'valid' : 'invalid'}`}>
        <StatusIcon size={24} aria-hidden="true" />
        <div>
          <h3>{isValid ? `Valid ${typeName} format` : `Invalid ${typeName}`}</h3>
          {normalized && <code>{normalized}</code>}
        </div>
      </div>
      <IssueList title="Errors" issues={errors} tone="error" icon={CircleX} />
      <IssueList title="Warnings" issues={warnings} tone="warning" icon={TriangleAlert} />
      {segments && <Segments type={type} segments={segments} errors={errors} />}
      <p className="result__note">
        This checks structure only. It does not confirm that the entity is registered with the MCA or is active.
      </p>
    </div>
  );
}

export default function ValidationWorkspace() {
  const [value, setValue] = useState('');
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('');
  const inputRef = useRef(null);

  let detectedType = TYPES.UNKNOWN;
  try {
    detectedType = validateIdentifier(value).type;
  } catch {
    // Reported when the user presses Validate.
  }

  const handleChange = (event) => {
    setValue(event.target.value);
    setResult(null);
    setMessage('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setResult(null);
    setMessage('');
    try {
      const next = validateIdentifier(value);
      if (next.errors.some((error) => error.code === 'EMPTY_INPUT')) {
        setMessage(next.errors[0].message);
        inputRef.current.focus();
      } else {
  setResult(next);
  saveToHistory([next], 'single');
}
    } catch (error) {
      console.error(error);
      setMessage('Something went wrong while validating. Please try again.');
    }
  };

  const handleReset = () => {
    setValue('');
    setResult(null);
    setMessage('');
    inputRef.current.focus();
  };

  return (
    <section id="workspace" className="card workspace" aria-labelledby="workspace-title">
      <div className="workspace__heading">
        <h2 id="workspace-title">Identifier validation</h2>
        <p>Enter a CIN (21 characters) or an LLPIN (such as AAB-1234).</p>
      </div>

      <div className="workspace__body">
        <form onSubmit={handleSubmit} noValidate>
          <div className="field__top">
            <label htmlFor="identifier">CIN or LLPIN</label>
            <span className="type-badge">
              {detectedType === TYPES.UNKNOWN ? 'Type: not detected' : `Detected: ${detectedType}`}
            </span>
          </div>
          <div className="field__row">
            <input
              ref={inputRef}
              id="identifier"
              className="field__input"
              value={value}
              onChange={handleChange}
              placeholder="e.g. L17110MH1973PLC019786"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck="false"
              aria-invalid={Boolean(message) || result?.isValid === false}
              aria-describedby={message ? 'identifier-message' : undefined}
            />
            <button type="submit" className="button button--primary">
              <ScanLine size={18} aria-hidden="true" />
              Validate
            </button>
            <button type="button" className="button" onClick={handleReset} disabled={!value && !result && !message}>
              <RotateCcw size={18} aria-hidden="true" />
              Clear
            </button>
          </div>
          {message && (
            <p id="identifier-message" className="field__message" role="alert">{message}</p>
          )}
        </form>

        <div aria-live="polite">{result && <Result result={result} />}</div>
      </div>
    </section>
  );
}