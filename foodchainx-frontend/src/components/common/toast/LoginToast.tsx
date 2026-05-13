import React, { useEffect, useState } from 'react';
import styles from './LoginToast.module.css';

interface LoginToastProps {
  dashboardName: string;
}

const LoginToast: React.FC<LoginToastProps> = ({ dashboardName }) => {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => Math.max(0, prev - 1));
    }, 15); // Smooth progress bar drain over 1.5s
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={styles.toastContainer}>
      <div className={styles.iconSection}>
        <i className="bi bi-shield-check-fill"></i>
      </div>
      <div className={styles.contentSection}>
        <h6 className="mb-1 fw-bold">Sign-in Successful!</h6>
        <p className="mb-0 small text-muted">
          Entering <strong>{dashboardName}</strong>...
        </p>
      </div>
      <div className={styles.progressBar}>
        <div className={styles.progressFill} style={{ width: `${progress}%` }}></div>
      </div>
    </div>
  );
};

export default LoginToast;