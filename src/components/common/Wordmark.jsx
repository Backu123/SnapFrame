import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Wordmark component
 * Renders the "SnapFrame" logo with a playful die-cut sticker look:
 * Fredoka font, bright blue fill, thick white stroke, and soft drop shadow.
 */
export default function Wordmark({ size = 'md', to = null, className = '' }) {
  const sizeClasses = {
    sm: 'text-2xl',
    md: 'text-3xl sm:text-4xl',
    lg: 'text-4xl sm:text-5xl',
    xl: 'text-5xl sm:text-7xl',
  };

  const content = (
    <span
      className={`wordmark-diecut select-none inline-block tracking-tight font-fredoka font-bold ${sizeClasses[size] || sizeClasses.md} ${className}`}
    >
      SnapFrame
    </span>
  );

  if (to) {
    return (
      <Link to={to} className="inline-block transition-transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-blue-400 rounded-full">
        {content}
      </Link>
    );
  }

  return content;
}
