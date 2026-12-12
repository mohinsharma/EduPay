import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success', duration = 4000) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      {/* Toast Notification Container */}
      <div
        style={{
          position: 'fixed',
          top: '24px',
          right: '24px',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          maxWidth: '420px',
          pointerEvents: 'none'
        }}
      >
        {toasts.map(toast => {
          let borderCol = 'var(--gold-primary)';
          let bgCol = '#151515';
          let icon = <CheckCircle2 size={18} color="#34D399" />;

          if (toast.type === 'error') {
            borderCol = '#EF4444';
            icon = <AlertCircle size={18} color="#EF4444" />;
          } else if (toast.type === 'info') {
            borderCol = 'var(--gold-light)';
            icon = <Info size={18} color="var(--gold-light)" />;
          }

          return (
            <div
              key={toast.id}
              className="anim-fade-in-down"
              style={{
                pointerEvents: 'auto',
                background: bgCol,
                border: `1px solid ${borderCol}`,
                borderRadius: '8px',
                padding: '12px 16px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.5), 0 0 15px rgba(200, 166, 70, 0.15)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                color: '#FFFDF8',
                fontSize: '0.9rem'
              }}
            >
              <div>{icon}</div>
              <div style={{ flex: 1, lineHeight: 1.4 }}>{toast.message}</div>
              <button
                onClick={() => removeToast(toast.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#9CA9B8',
                  cursor: 'pointer',
                  padding: '2px',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};
