import { useEffect, useState } from 'react';

// Determines initial theme from localStorage, falling back to the OS color scheme.
function getInitialDark() {
  const saved = localStorage.getItem('theme');
  if (saved === 'dark') return true;
  if (saved === 'light') return false;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

// Manages light/dark theme state, persists it in localStorage, and syncs the <html> class.
export function useTheme() {
  const [isDark, setIsDark] = useState(getInitialDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = () => setIsDark((prev) => !prev);
  return { isDark, toggleTheme };
}
