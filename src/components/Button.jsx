import React from 'react';
import './Button.css';

/**
 * Glassmorphism Button Component
 * Provides a frosted glass effect button
 */
const Button = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  fullWidth = false,
  className = '',
  icon = null,
  iconPosition = 'left',
  ...props
}) => {
  const buttonClasses = [
    'glass-button',
    `glass-button--${variant}`,
    `glass-button--${size}`,
    fullWidth ? 'glass-button--full-width' : '',
    loading ? 'glass-button--loading' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={buttonClasses}
      {...props}
    >
      {loading ? (
        <span className="glass-button__spinner" />
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <span className="glass-button__icon glass-button__icon--left">{icon}</span>
          )}
          <span className="glass-button__text">{children}</span>
          {icon && iconPosition === 'right' && (
            <span className="glass-button__icon glass-button__icon--right">{icon}</span>
          )}
        </>
      )}
    </button>
  );
};

export default Button;
