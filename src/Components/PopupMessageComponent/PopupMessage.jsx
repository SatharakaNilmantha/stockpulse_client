import React from 'react';
import { Toaster, toast } from 'react-hot-toast';

export default function PopupMessage() {
  return (
    <Toaster
      position="bottom-right"
      toastOptions={{
        duration: 3200,
        style: {
          background: 'var(--surface)',
          color: 'var(--text)',
          border: '1px solid var(--border-strong)',
          borderRadius: '12px',
          padding: '12px 18px',
          fontSize: '0.92rem',
          fontWeight: '500',
          boxShadow: 'var(--shadow)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          zIndex: 99999,
        },
        success: {
          iconTheme: {
            primary: 'var(--ok)',
            secondary: '#FFFFFF',
          },
        },
        error: {
          iconTheme: {
            primary: 'var(--bad)',
            secondary: '#FFFFFF',
          },
        },
      }}
    />
  );
}

export const showToast = (msg, type = 'success') => {
  if (type === 'error') {
    toast.error(msg);
  } else if (type === 'loading') {
    return toast.loading(msg);
  } else {
    toast.success(msg);
  }
};
