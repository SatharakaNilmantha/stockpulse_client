import React, { createContext, useContext, useEffect, useState } from 'react';
import logoLight from '../Images/logo/logo-light.jpeg';
import logoDark from '../Images/logo/logo-dark.jpeg';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    try {
      return (
        localStorage.getItem('sp-theme') ||
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      );
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    try {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('sp-theme', theme);
    } catch (e) {
      console.error('Error saving theme', e);
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const isDark = theme === 'dark';
  const logo = isDark ? logoDark : logoLight;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, isDark, logo, logoLight, logoDark }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
