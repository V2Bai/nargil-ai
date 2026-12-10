import { useState } from 'react';
import { Moon, Sun } from './icons.tsx';

export function ThemeToggle() {
  const [light, setLight] = useState(() => document.documentElement.dataset.theme === 'light');

  function toggle() {
    const next = !light;
    const root = document.documentElement;
    if (next) root.dataset.theme = 'light';
    else delete root.dataset.theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next ? '#fff5e7' : '#241006');
    try { localStorage.setItem('nargil-theme', next ? 'light' : 'dark'); }
    catch { /* The choice still applies to this document. */ }
    setLight(next);
  }

  const Icon = light ? Sun : Moon;
  return <button type="button" role="switch" className="theme-toggle" aria-checked={light}
    aria-label="زمینهٔ روشن" onClick={toggle}>
    <Icon size={18} /><span aria-hidden="true">{light ? 'روشن' : 'تیره'}</span>
  </button>;
}
