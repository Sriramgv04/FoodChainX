import React from 'react';
import { Spinner } from 'react-bootstrap';
import styles from './Button.module.css';

interface ButtonProps {
  label: string;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  // UPDATED: Added 'sage' to the allowed types
  variant?: 'primary' | 'outline-sage' | 'sage'; 
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
}

const Button: React.FC<ButtonProps> = ({
  label,
  onClick,
  type = 'button',
  variant = 'primary',
  isLoading = false,
  disabled = false,
  className = '',
}) => {
  // IMPROVISED: Using a lookup object for cleaner class selection
  const variantClasses: Record<string, string> = {
    primary: styles.primary,
    'outline-sage': styles.outlineSage,
    sage: styles.sage, // New solid sage variant
  };

  const combinedClasses = [
    styles.btnBase,
    variantClasses[variant] || styles.primary,
    isLoading ? styles.loading : '',
    disabled ? styles.disabled : '',
    className 
  ].join(' ');

  return (
    <button
      type={type}
      className={combinedClasses}
      onClick={onClick}
      disabled={disabled || isLoading}
    >
      {isLoading ? (
        <>
          <Spinner
            as="span"
            animation="border"
            size="sm"
            role="status"
            aria-hidden="true"
            className="me-2"
          />
          {label}
        </>
      ) : (
        label
      )}
    </button>
  );
};

export default Button;