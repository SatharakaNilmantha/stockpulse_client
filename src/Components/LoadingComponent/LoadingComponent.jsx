import React from 'react';
import Icon from '../IconComponent/Icon';

export default function LoadingComponent({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] gap-3 text-[var(--muted)]">
      <div className="w-10 h-10 border-3 border-[var(--border-strong)] border-t-[var(--primary)] rounded-full animate-spin" />
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
}
