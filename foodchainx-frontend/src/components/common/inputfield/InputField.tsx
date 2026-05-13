// src/components/common/InputField/InputField.tsx
import React from 'react';
import { Form } from 'react-bootstrap';
import styles from './InputField.module.css';

interface InputFieldProps {
  label: string;
  type?: 'text' | 'password' | 'email' | 'number' | 'date';
  placeholder?: string;
  value?: string | number;
  name?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  helpText?: string;
}

const InputField: React.FC<InputFieldProps> = ({
  label,
  type = 'text',
  placeholder,
  value = '',
  name = '',
  onChange = () => {},
  error,
  required = false,
  disabled = false,
  className = '',
}) => {
  return (
    <div className={`${styles.group} ${className}`}>
      <label className={styles.label}>
        {label} {required && <span className={styles.requiredStar}>*</span>}
      </label>
      
      <Form.Control
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        isInvalid={!!error}
        className={`${styles.input} ${error ? styles.inputError : ''}`}
      />
      
      {error && (
        <div className={styles.errorMessage}>
          {error}
        </div>
      )}
    </div>
  );
};

export default InputField;