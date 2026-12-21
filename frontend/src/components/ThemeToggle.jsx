import { useTheme } from '../context/ThemeContext';

const Svg = ({ children }) => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);

const OPTIONS = [
  { key: 'system', label: 'System', icon: <Svg><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></Svg> },
  { key: 'light', label: 'Light', icon: <Svg><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></Svg> },
  { key: 'dark', label: 'Dark', icon: <Svg><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></Svg> },
];

export function ThemeToggle() {
  const { mode, setMode } = useTheme();
  return (
    <div className="theme-toggle" role="radiogroup" aria-label="Theme">
      {OPTIONS.map((o) => (
        <button key={o.key} type="button" role="radio" aria-checked={mode === o.key} title={o.label}
          className={mode === o.key ? 'active' : ''} onClick={() => setMode(o.key)}>
          {o.icon}
        </button>
      ))}
    </div>
  );
}
