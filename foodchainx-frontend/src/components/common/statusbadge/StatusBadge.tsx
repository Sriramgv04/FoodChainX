// src/components/common/StatusBadge/StatusBadge.tsx
import React from 'react';
import styles from './StatusBadge.module.css';

interface StatusBadgeProps {
  status: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  // Map the incoming status string to our CSS module classes
  const getStatusClass = (status: string) => {
    switch (status.toUpperCase()) {
      case 'HARVESTED': return styles.harvested;
      case 'IN_TRANSIT': return styles.inTransit;
      case 'REJECTED': return styles.rejected;
      case 'PENDING': return styles.pending;
      default: return styles.default;
    }
  };

  return (
    <span className={`${styles.badgeBase} ${getStatusClass(status)}`}>
      {status.replace('_', ' ')}
    </span>
  );
};

export default StatusBadge;