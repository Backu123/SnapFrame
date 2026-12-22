import React from 'react';

/**
 * KioskCard component
 * The main container matching the Figma mockup:
 * - Thick dark midnight border (#1F3A8A)
 * - Deep rounded corners (rounded-3xl)
 * - Soft white-to-pale-blue interior
 * - Responsive margins & paddings
 */
export default function KioskCard({ children, className = '', maxWidth = 'max-w-5xl' }) {
  return (
    <div className="w-full min-h-screen p-3 sm:p-6 md:p-8 flex items-center justify-center">
      <div
        className={`w-full ${maxWidth} kiosk-card p-4 sm:p-6 md:p-8 flex flex-col relative transition-all ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
