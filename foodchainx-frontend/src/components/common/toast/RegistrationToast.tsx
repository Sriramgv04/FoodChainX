import React, { useEffect, useState } from 'react';
import styles from './RegistrationToast.module.css';

interface RegistrationToastProps {
  onComplete: () => void;
}

const RegistrationToast: React.FC<RegistrationToastProps> = ({ onComplete }) => {
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (countdown === 0) {
      onComplete();
      return;
    }
    const timer = setInterval(() => setCountdown(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown, onComplete]);

  return (
    <div className={styles.toastContainer}>
      <div className={styles.iconSection}>
        <i className="bi bi-check-circle-fill"></i>
      </div>
      <div className={styles.contentSection}>
        <h6 className="mb-1 fw-bold">Registration Successful!</h6>
        <p className="mb-0 small text-muted">
          Redirecting to login in <strong>{countdown}s</strong>...
        </p>
      </div>
      <div className={styles.progressBar}>
        <div className={styles.progressFill} style={{ width: `${(countdown / 5) * 100}%` }}></div>
      </div>
    </div>
  );
};

export default RegistrationToast;