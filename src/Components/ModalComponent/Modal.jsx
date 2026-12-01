import React, { useEffect } from 'react';
import Icon from '../IconComponent/Icon';

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  size = 'normal',
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className={`overlay ${isOpen ? 'open' : ''}`}
      onClick={(e) => {
        if (e.target.classList.contains('overlay')) onClose();
      }}
    >
      <div className={`modal ${size === 'sm' ? 'sm' : ''}`}>
        {(title || subtitle) && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '16px' }}>
            <div>
              {title && <h3>{title}</h3>}
              {subtitle && <p className="sub">{subtitle}</p>}
            </div>
            <button
              type="button"
              className="iconbtn"
              onClick={onClose}
              aria-label="Close modal"
              style={{ flexShrink: 0 }}
            >
              <Icon name="x" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
