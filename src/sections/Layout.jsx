import { LINKS } from '../content';
import { useTheme } from '../hooks';
import { Icon } from '../components/icons';

const NAV = [
  ['#proof', 'Proof'],
  ['#journey', 'Journey'],
  ['#education', 'Education'],
  ['#news', 'In the news'],
  ['#contact', 'Contact'],
];

const THEME_LABEL = { system: 'Auto (matches your system)', light: 'Light', dark: 'Dark' };
const THEME_ICON = { system: 'auto', light: 'sun', dark: 'moon' };

// Cycles Auto → Light → Dark. The icon shows the current mode.
function ThemeToggle() {
  const { pref, next, cycle } = useTheme();
  const label = `Theme: ${THEME_LABEL[pref]}. Switch to ${THEME_LABEL[next]}.`;
  return (
    <button type="button" className="pill theme-btn" onClick={cycle} aria-label={label} title={label}>
      <Icon name={THEME_ICON[pref]} size={18} width={1.8} />
    </button>
  );
}

export function Nav() {
  return (
    <nav className="nav" aria-label="Primary">
      <div className="wrap nav-inner">
        <a href="#top" className="wordmark">Tanmay <span>Shelar</span></a>
        <div className="nav-links">
          {NAV.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        </div>
        <div className="nav-right">
          <ThemeToggle />
          <a className="ghost sm" href={LINKS.resume} target="_blank" rel="noopener noreferrer">Resume</a>
        </div>
      </div>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="wrap footer">
      <span>© 2027 Tanmay Shelar</span>
      <span>Designed and built with care in Tempe, Arizona.</span>
    </footer>
  );
}
