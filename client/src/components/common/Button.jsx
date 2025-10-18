import React from 'react';
import { Loader } from 'lucide-react';

const Button = ({ 
  children, 
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  onClick,
  type = 'button',
  icon: Icon,
  ...props 
}) => {
  const baseStyles = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '500',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'all 0.2s ease',
    position: 'relative',
    overflow: 'hidden',
    textDecoration: 'none',
    fontFamily: 'inherit',
    fontSize: 'inherit'
  };

  const sizeStyles = {
    small: {
      padding: '8px 12px',
      fontSize: '14px',
      minHeight: '32px'
    },
    medium: {
      padding: '10px 16px',
      fontSize: '14px',
      minHeight: '40px'
    },
    large: {
      padding: '12px 20px',
      fontSize: '16px',
      minHeight: '48px'
    }
  };

  const variantStyles = {
    primary: {
      backgroundColor: '#4F46E5',
      color: '#FFFFFF',
      border: '1px solid #4F46E5',
      hover: {
        backgroundColor: '#4338CA',
        borderColor: '#4338CA'
      },
      disabled: {
        backgroundColor: '#9CA3AF',
        borderColor: '#9CA3AF',
        color: '#FFFFFF'
      }
    },
    secondary: {
      backgroundColor: '#FFFFFF',
      color: '#374151',
      border: '1px solid #D1D5DB',
      hover: {
        backgroundColor: '#F9FAFB',
        borderColor: '#9CA3AF'
      },
      disabled: {
        backgroundColor: '#F3F4F6',
        borderColor: '#D1D5DB',
        color: '#9CA3AF'
      }
    },
    success: {
      backgroundColor: '#059669',
      color: '#FFFFFF',
      border: '1px solid #059669',
      hover: {
        backgroundColor: '#047857',
        borderColor: '#047857'
      },
      disabled: {
        backgroundColor: '#9CA3AF',
        borderColor: '#9CA3AF',
        color: '#FFFFFF'
      }
    },
    danger: {
      backgroundColor: '#DC2626',
      color: '#FFFFFF',
      border: '1px solid #DC2626',
      hover: {
        backgroundColor: '#B91C1C',
        borderColor: '#B91C1C'
      },
      disabled: {
        backgroundColor: '#9CA3AF',
        borderColor: '#9CA3AF',
        color: '#FFFFFF'
      }
    },
    ghost: {
      backgroundColor: 'transparent',
      color: '#4F46E5',
      border: '1px solid transparent',
      hover: {
        backgroundColor: '#EEF2FF',
        borderColor: 'transparent'
      },
      disabled: {
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        color: '#9CA3AF'
      }
    }
  };

  const currentVariant = variantStyles[variant] || variantStyles.primary;
  const currentSize = sizeStyles[size] || sizeStyles.medium;

  const styles = {
    ...baseStyles,
    ...currentSize,
    backgroundColor: disabled ? currentVariant.disabled.backgroundColor : currentVariant.backgroundColor,
    color: disabled ? currentVariant.disabled.color : currentVariant.color,
    border: `1px solid ${disabled ? currentVariant.disabled.borderColor : currentVariant.border}`,
    opacity: disabled ? 0.6 : 1
  };

  const handleMouseEnter = (e) => {
    if (!disabled && !loading) {
      e.target.style.backgroundColor = currentVariant.hover.backgroundColor;
      e.target.style.borderColor = currentVariant.hover.borderColor;
    }
  };

  const handleMouseLeave = (e) => {
    if (!disabled && !loading) {
      e.target.style.backgroundColor = currentVariant.backgroundColor;
      e.target.style.borderColor = currentVariant.border;
    }
  };

  return (
    <button
      type={type}
      style={styles}
      onClick={disabled || loading ? undefined : onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <Loader style={{ 
          width: '16px', 
          height: '16px',
          animation: 'spin 1s linear infinite'
        }} />
      )}
      
      {!loading && Icon && (
        <Icon style={{ width: '16px', height: '16px' }} />
      )}
      
      <span style={{ 
        opacity: loading ? 0 : 1 
      }}>
        {children}
      </span>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </button>
  );
};

export default Button;