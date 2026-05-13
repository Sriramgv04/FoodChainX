// src/components/common/GlobalModal/GlobalModal.tsx
import React from 'react';
import { Modal } from 'react-bootstrap';
import Button from '../button/Button';// Ensure this path is correct now
import styles from './GlobalModal.module.css';

interface GlobalModalProps {
  show: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  onSave?: () => void;
  saveLabel?: string;
  size?: 'sm' | 'lg' | 'xl';
  isLoading?: boolean;
}

const GlobalModal: React.FC<GlobalModalProps> = ({
  show,
  onClose,
  title,
  children,
  onSave,
  saveLabel = "Save Changes",
  size,
  isLoading = false
}) => {
  return (
    <Modal 
      show={show} 
      onHide={onClose} 
      size={size} 
      centered 
      className={styles.modalWrapper}
    >
      <Modal.Header closeButton className={styles.header}>
        <Modal.Title className={styles.title}>{title}</Modal.Title>
      </Modal.Header>
      
      <Modal.Body className={styles.body}>
        {children}
      </Modal.Body>

      {onSave && (
        <Modal.Footer className={styles.footer}>
          <Button 
            label="Cancel" 
            variant="outline-sage" 
            onClick={onClose} 
            className="me-2"
          />
          <Button 
            label={saveLabel} 
            onClick={onSave} 
            isLoading={isLoading}
          />
        </Modal.Footer>
      )}
    </Modal>
  );
};

export default GlobalModal;