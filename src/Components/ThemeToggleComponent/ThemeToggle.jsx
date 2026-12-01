import React from 'react';
import { useTheme } from '../../Context/ThemeContext';
import Icon from '../IconComponent/Icon';

export default function ThemeToggle({ className = '' }) {
  const { toggleTheme } = useTheme();

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`}
      onClick={toggleTheme}
      aria-label="Toggle light / dark theme"
      title="Toggle light / dark theme"
    >
      <Icon name="sun" className="sun" />
      <Icon name="moon" className="moon" />
    </button>
  );
}
