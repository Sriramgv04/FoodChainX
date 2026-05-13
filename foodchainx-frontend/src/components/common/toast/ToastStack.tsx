import React, { useEffect, useState } from 'react';
import { useNotifications } from '../../../context/NotificationContext';
import type { Notification } from '../../../context/NotificationContext';
import styles from './ToastStack.module.css';

const ICON_MAP: Record<string, string> = {
  success: 'bi-check-circle-fill',
  error: 'bi-exclamation-circle-fill',
  warning: 'bi-exclamation-triangle-fill',
  info: 'bi-info-circle-fill',
};

const COLOR_MAP: Record<string, string> = {
  success: '#729b6f',
  error: '#e53e3e',
  warning: '#d97706',
  info: '#3182ce',
};

const DURATION = 4000;

const ToastItem: React.FC<{
  toast: Notification;
  index: number;
  onDismiss: (id: string) => void;
}> = ({ toast, index, onDismiss }) => {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const step = 15;
    const decrement = (step / DURATION) * 100;
    const timer = setInterval(() => {
      setProgress(prev => {
        const next = prev - decrement;
        if (next <= 0) { clearInterval(timer); return 0; }
        return next;
      });
    }, step);
    return () => clearInterval(timer);
  }, []);

  const color = COLOR_MAP[toast.type] ?? '#729b6f';
  const icon = ICON_MAP[toast.type] ?? 'bi-bell-fill';

  return (
    <div className={styles.toastContainer} style={{ top: `${30 + index * 110}px` }}>
      <div className={styles.iconSection} style={{ color }}>
        <i className={`bi ${icon}`}></i>
      </div>
      <div className={styles.contentSection}>
        <h6 className="mb-1 fw-bold">{toast.title}</h6>
        <p className="mb-0 small text-muted">{toast.message}</p>
      </div>
      <button className={styles.closeBtn} onClick={() => onDismiss(toast.id)}>
        <i className="bi bi-x"></i>
      </button>
      <div className={styles.progressBar}>
        <div className={styles.progressFill} style={{ width: `${progress}%`, backgroundColor: color }} />
      </div>
    </div>
  );
};

const ToastStack = () => {
  const { toasts, dismissToast } = useNotifications();

  return (
    <>
      {toasts.map((t, index) => (
        <ToastItem key={t.id} toast={t} index={index} onDismiss={dismissToast} />
      ))}
    </>
  );
};

export default ToastStack;
