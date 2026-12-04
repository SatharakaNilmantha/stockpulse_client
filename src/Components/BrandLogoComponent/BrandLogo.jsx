import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../Context/ThemeContext';

/**
 * BrandLogo
 * ---------
 * Renders the theme-aware StockPulse brand logo image.
 * - variant="auto": switches automatically between logo-light and logo-dark with the active theme
 * - variant="dark": locks to logo-dark (used on always-dark sidebars and auth art panels)
 * - variant="light": locks to logo-light
 */
export default function BrandLogo({
  to = '/',
  variant = 'auto',
  className = '',
  onClick,
  ariaLabel = 'StockPulse Home',
}) {
  const { isDark, logoLight, logoDark } = useTheme();
  const resolvedVariant = variant === 'auto' ? (isDark ? 'dark' : 'light') : variant;
  const src = resolvedVariant === 'dark' ? logoDark : logoLight;

  return (
    <Link
      to={to}
      onClick={onClick}
      aria-label={ariaLabel}
      className={`logo brand-logo ${className}`.trim()}
    >
      <img
        src={src}
        alt="StockPulse — Inventory Management System"
        className={`brand-logo-img brand-logo-img--${resolvedVariant}`}
      />
    </Link>
  );
}
