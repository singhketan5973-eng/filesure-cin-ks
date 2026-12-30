import { useEffect, useState } from 'react';
import {
  CircleCheck, CircleX, History, LayoutDashboard, ListChecks,
  Menu, Moon, ScanLine, ShieldCheck, Sun, X,
} from 'lucide-react';
import ValidationWorkspace from './components/ValidationWorkspace.jsx';
import BulkValidator from './components/BulkValidator.jsx';
import './App.css';
import HistoryPage from './components/HistoryPage.jsx';

const APP_VERSION = 'v0.1.0';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '#overview' },
  { id: 'checker', label: 'CIN Checker', icon: ScanLine, href: '#workspace' },
  { id: 'history', label: 'Validation History', icon: History, href: '#history' },
  
];

const SUMMARY_CARDS = [
  { id: 'total', label: 'Total Checked', icon: ListChecks, tone: 'accent' },
  { id: 'valid', label: 'Valid Identifiers', icon: CircleCheck, tone: 'success' },
  { id: 'invalid', label: 'Invalid Identifiers', icon: CircleX, tone: 'danger' },
];

function Sidebar({ activeId, isOpen, onNavigate, onClose }) {
  return (
    <aside id="sidebar" className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
      <div className="brand">
        <span className="brand__mark"><ShieldCheck size={20} aria-hidden="true" /></span>
        <span>
          <strong className="brand__name">FileSure</strong>
          <span className="brand__product">CIN Checker</span>
        </span>
        <button type="button" className="icon-button sidebar__close" onClick={onClose} aria-label="Close menu">
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <nav className="nav" aria-label="Main">
        {NAV_ITEMS.map(({ id, label, icon: Icon, href }) =>
          href ? (
            <a
              key={id}
              href={href}
              className={`nav__item ${activeId === id ? 'nav__item--active' : ''}`}
              aria-current={activeId === id ? 'page' : undefined}
              onClick={() => onNavigate(id)}
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </a>
          ) : (
            <button key={id} type="button" className="nav__item" disabled>
              <Icon size={18} aria-hidden="true" />
              {label}
              <span className="nav__tag">Soon</span>
            </button>
          ),
        )}
      </nav>

      <div className="version">
        <span>FileSure CIN</span>
        <span className="version__badge">{APP_VERSION}</span>
      </div>
    </aside>
  );
}

function ThemeToggle() {
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme || 'light'
  );

  const isDark = theme === 'dark';
  const Icon = isDark ? Sun : Moon;

  const toggle = () => {
    const next = isDark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setTheme(next);

    try {
      localStorage.setItem('filesure-cin:theme', next);
    } catch {
      // Theme still applies until refresh.
    }
  };

  const label = `Switch to ${isDark ? 'light' : 'dark'} mode`;

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={label}
      title={label}
    >
      <Icon size={18} aria-hidden="true" />
    </button>
  );
}

function Header({ isMenuOpen, onOpenMenu }) {
  return (
    <header className="header">
      <button
        type="button"
        className="icon-button header__menu"
        onClick={onOpenMenu}
        aria-label="Open menu"
        aria-controls="sidebar"
        aria-expanded={isMenuOpen}
      >
        <Menu size={20} aria-hidden="true" />
      </button>
      <div className="header__text">
        <h1>CIN &amp; LLPIN Checker</h1>
        <p>Check the format of Indian company and LLP identifiers in one place.</p>
      </div>
      <ThemeToggle />
      <span className="status">
        <span className="status__dot" aria-hidden="true" />
        Structural checks only
      </span>
    </header>
  );
}

function SummaryCard({ label, value, icon: Icon, tone }) {
  return (
    <article className="card summary">
      <div>
        <h2 className="summary__label">{label}</h2>
        <p className="summary__value">{value}</p>
      </div>
      <span className={`summary__icon summary__icon--${tone}`}>
        <Icon size={20} aria-hidden="true" />
      </span>
    </article>
  );
}

export default function App() {
  const viewFromHash = () =>
  ({ '#history': 'history', '#workspace': 'checker' })[window.location.hash] ?? 'dashboard';

const [activeId, setActiveId] = useState(viewFromHash);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [stats, setStats] = useState({ total: 0, valid: 0, invalid: 0 });

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  useEffect(() => {
  const sync = () => setActiveId(viewFromHash());
  window.addEventListener('hashchange', sync);
  return () => window.removeEventListener('hashchange', sync);
}, []);

useEffect(() => {
  if (activeId === 'checker') {
    document.getElementById('workspace')?.scrollIntoView();
  }
}, [activeId]);

  const handleNavigate = (id) => {
    setActiveId(id);
    setIsMenuOpen(false);
  };

  return (
    <div className="layout">
      <Sidebar
        activeId={activeId}
        isOpen={isMenuOpen}
        onNavigate={handleNavigate}
        onClose={() => setIsMenuOpen(false)}
      />
      {isMenuOpen && <div className="backdrop" onClick={() => setIsMenuOpen(false)} aria-hidden="true" />}

      <main id="overview" className="content">
       <Header isMenuOpen={isMenuOpen} onOpenMenu={() => setIsMenuOpen(true)} />

<div className="view" hidden={activeId === 'history'}>
  <section className="summary-grid" aria-label="Latest bulk validation summary">
    {SUMMARY_CARDS.map(({ id, ...card }) => (
      <SummaryCard key={id} {...card} value={stats[id]} />
    ))}
  </section>

  <ValidationWorkspace />
  <BulkValidator onStatsChange={setStats} />
</div>

{activeId === 'history' && <HistoryPage />}
      </main>
    </div>
  );
}