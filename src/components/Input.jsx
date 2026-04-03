import React from 'react';
import './Input.css';

/**
 * Glassmorphism Input Component
 * Provides a frosted glass effect input field
 */
const Input = ({
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  name,
  id,
  min,
  max,
  step,
  disabled = false,
  required = false,
  className = '',
  icon = null,
  suffix = null,
  ...props
}) => {
  const inputId = id || name || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={`glass-input-wrapper ${className}`}>
      {label && (
        <label htmlFor={inputId} className="glass-input-label">
          {label}
          {required && <span className="glass-input-required">*</span>}
        </label>
      )}
      <div className="glass-input-container">
        {icon && <span className="glass-input-icon">{icon}</span>}
        <input
          type={type}
          id={inputId}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          required={required}
          className="glass-input"
          {...props}
        />
        {suffix && <span className="glass-input-suffix">{suffix}</span>}
      </div>
    </div>
  );
};

export default Input;
