import React from 'react';
import './Card.css';

/**
 * Glassmorphism Card Component
 * Provides a frosted glass effect container
 */
const Card = ({ 
  children, 
  className = '', 
  title = null,
  subtitle = null,
  variant = 'default',
  ...props 
}) => {
  return (
    <div 
      className={`glass-card glass-card--${variant} ${className}`}
      {...props}
    >
      {(title || subtitle) && (
        <div className="glass-card__header">
          {title && <h2 className="glass-card__title">{title}</h2>}
          {subtitle && <p className="glass-card__subtitle">{subtitle}</p>}
        </div>
      )}
      <div className="glass-card__content">
        {children}
      </div>
    </div>
  );
};

export default Card;
