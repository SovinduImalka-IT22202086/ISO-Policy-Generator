import React, { useEffect } from 'react';
import { X } from 'lucide-react';

const Modal = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  size = 'medium',
  showCloseButton = true,
  preventClose = false 
}) => {
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.keyCode === 27 && !preventClose) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose, preventClose]);

  if (!isOpen) return null;

  const sizeStyles = {
    small: { width: '400px' },
    medium: { width: '600px' },
    large: { width: '800px' },
    xlarge: { width: '1000px' }
  };

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget && !preventClose) {
      onClose();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px'
      }}
      onClick={handleBackdropClick}
    >
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '12px',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          ...sizeStyles[size]
        }}
      >
        {/* Header */}
        {(title || showCloseButton) && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '24px 24px 0 24px',
            flexShrink: 0
          }}>
            {title && (
              <h2 style={{
                fontSize: '20px',
                fontWeight: '600',
                color: '#111827',
                margin: 0
              }}>
                {title}
              </h2>
            )}
            
            {showCloseButton && !preventClose && (
              <button
                onClick={onClose}
                style={{
                  padding: '8px',
                  border: 'none',
                  backgroundColor: 'transparent',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  color: '#6B7280',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#F3F4F6';
                  e.target.style.color = '#374151';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'transparent';
                  e.target.style.color = '#6B7280';
                }}
              >
                <X style={{ width: '20px', height: '20px' }} />
              </button>
            )}
          </div>
        )}

        {/* Content */}
        <div style={{
          flex: 1,
          overflow: 'auto',
          padding: '24px'
        }}>
          {children}
        </div>
      </div>
    </div>
  );
};

// Modal Components for common patterns
export const ModalHeader = ({ children }) => (
  <div style={{
    marginBottom: '16px'
  }}>
    {children}
  </div>
);

export const ModalBody = ({ children }) => (
  <div style={{
    marginBottom: '24px'
  }}>
    {children}
  </div>
);

export const ModalFooter = ({ children, alignment = 'end' }) => (
  <div style={{
    display: 'flex',
    justifyContent: alignment === 'start' ? 'flex-start' : 
                   alignment === 'center' ? 'center' : 'flex-end',
    gap: '12px',
    paddingTop: '24px',
    borderTop: '1px solid #E5E7EB',
    flexShrink: 0
  }}>
    {children}
  </div>
);

export default Modal;