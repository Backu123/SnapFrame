import React from 'react';

/**
 * Chunky pill button component
 * Features a 3D solid bottom shadow that depresses on click, matching the Figma kiosk style.
 */
export default function Button({
  children,
  variant = 'pink',
  size = 'md',
  onClick,
  disabled = false,
  type = 'button',
  className = '',
  iconLeft,
  iconRight,
  'aria-label': ariaLabel,
}) {
  const sizeClasses = {
    sm: 'px-4 py-1.5 text-sm',
    md: 'px-6 py-2.5 text-base sm:text-lg',
    lg: 'px-8 py-3.5 text-lg sm:text-xl font-bold',
  };

  const variantClass =
    variant === 'hero'
      ? 'btn-start-hero'
      : variant === 'secondary'
        ? 'btn-secondary'
        : 'btn-pink';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`group font-fredoka select-none inline-flex items-center justify-center gap-2 rounded-full cursor-pointer focus:outline-none focus:ring-4 focus:ring-blue-300 ${variantClass} ${sizeClasses[size] || sizeClasses.md} ${className}`}
    >
      {iconLeft && <span className="relative z-10 inline-block transition-transform duration-200 group-hover:-translate-x-1">{iconLeft}</span>}
      <span className="relative z-10 transition-colors duration-300">{children}</span>
      {iconRight && <span className="relative z-10 inline-block transition-transform duration-200 group-hover:translate-x-1">{iconRight}</span>}
    </button>
  );
}
