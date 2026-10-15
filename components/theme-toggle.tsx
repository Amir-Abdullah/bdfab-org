'use client';

import { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem('bdfab-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const activeDark = saved ? saved === 'dark' : prefersDark;
    setIsDark(activeDark);
    if (activeDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('bdfab-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('bdfab-theme', 'light');
    }
  };

  if (!mounted) {
    return (
      <button
        aria-label="Toggle Theme"
        className="w-9 h-9 border-2 border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[2px_2px_0px_var(--shadow-color)] flex items-center justify-center text-xs font-bold transition-all opacity-70"
        disabled
      >
        <span className="w-4 h-4" />
      </button>
    );
  }

  return (
    <button
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
      title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
      className="w-9 h-9 border-2 border-[var(--border-main)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-warm)] text-[var(--text-primary)] shadow-[2px_2px_0px_var(--shadow-color)] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0px_var(--shadow-color)] flex items-center justify-center transition-all cursor-pointer shrink-0"
      id="theme-toggle-btn"
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-[#FFB84D] animate-spin-slow" />
      ) : (
        <Moon className="w-4 h-4 text-[#8B5E3C]" />
      )}
    </button>
  );
}
