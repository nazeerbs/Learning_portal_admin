// src/lib/theme.jsx

const THEME_KEY = 'theme'; // 'light' | 'dark' | 'system'

export function applyTheme(preference = 'system') {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.remove('light', 'dark');
  if (preference === 'light') root.classList.add('light');
  if (preference === 'dark') root.classList.add('dark');
  try { localStorage.setItem(THEME_KEY, preference); } catch {}
}

export function getStoredTheme() {
  try { return localStorage.getItem(THEME_KEY) || 'system'; } catch { return 'system'; }
}

export function initThemeFromStorage() {
  if (typeof window === 'undefined') return () => {};
  const initial = getStoredTheme();
  applyTheme(initial);

  // If user selected 'system', listen for OS changes and update variables instantly
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const onChange = () => {
    if (getStoredTheme() === 'system') applyTheme('system');
  };
  try { media.addEventListener('change', onChange); } catch { media.addListener?.(onChange); }

  return () => {
    try { media.removeEventListener('change', onChange); } catch { media.removeListener?.(onChange); }
  };
}
