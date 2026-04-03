import React from 'react';
import './CircularProgress.css';

/**
 * CircularProgress Component
 * Displays a circular progress bar with percentage
 */
const CircularProgress = ({
  completed = 0,
  total = 0,
  size = 120,
  strokeWidth = 8,
  showLabel = true,
  label = '',
  className = '',
}) => {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className={`circular-progress ${className}`} style={{ width: size, height: size }}>
      <svg
        className="circular-progress__svg"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
      >
        <defs>
          <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00FF87" />
            <stop offset="100%" stopColor="#00D4FF" />
          </linearGradient>
        </defs>
        {/* Background circle */}
        <circle
          className="circular-progress__background"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        {/* Progress circle */}
        <circle
          className="circular-progress__progress"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      {showLabel && (
        <div className="circular-progress__label">
          <span className="circular-progress__percentage">{percentage}%</span>
          {label && <span className="circular-progress__text">{label}</span>}
          <span className="circular-progress__count">
            {completed}/{total}
          </span>
        </div>
      )}
    </div>
  );
};

export default CircularProgress;
