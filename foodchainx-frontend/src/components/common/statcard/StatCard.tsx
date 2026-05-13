// src/components/common/StatCard/StatCard.tsx
import React from 'react';
import { Card } from 'react-bootstrap';
import styles from './StatCard.module.css';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: string;
  trend?: string;
  variant?: 'sage' | 'warning' | 'danger' | 'info';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, trend, variant = 'sage' }) => {
  const colorMap = {
    sage: 'var(--fcx-sage-green)',
    warning: 'var(--fcx-status-yellow)',
    danger: 'var(--fcx-status-red)',
    info: '#0dcaf0'
  };

  const selectedColor = colorMap[variant];

  return (
    <Card className={`${styles.card} shadow-sm`}>
      <Card.Body>
        <div className="d-flex align-items-center justify-content-between mb-3">
          <div 
            className={styles.iconWrapper} 
            style={{ backgroundColor: `${selectedColor}15`, color: selectedColor }}
          >
            <i className={`bi ${icon}`}></i>
          </div>
          {trend && <small className={`${styles.trend} text-success`}>{trend}</small>}
        </div>
        <h6 className={styles.title}>{title}</h6>
        <h3 className={styles.value}>{value}</h3>
      </Card.Body>
    </Card>
  );
};

export default StatCard;