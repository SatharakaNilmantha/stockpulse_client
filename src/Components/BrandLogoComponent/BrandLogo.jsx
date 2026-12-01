import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../IconComponent/Icon';
import { useTheme } from '../../Context/ThemeContext';

export default function BrandLogo({ to = '/', showImage = false, className = '' }) {
  const { isDark, logoLight, logoDark } = useTheme();

  return (
    <Link to={to} className={`logo flex items-center gap-2 ${className}`}>
      {showImage ? (
        <img
          src={isDark ? logoDark : logoLight}
          alt="StockPulse Logo"
          className="h-9 w-auto object-contain rounded-md"
        />
      ) : (
        <span className="logo-mark">
          <Icon name="pulse" />
        </span>
      )}
      <span>StockPulse</span>
    </Link>
  );
}
