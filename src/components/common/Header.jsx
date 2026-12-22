import React from 'react';
import Wordmark from './Wordmark';
import SessionTimer from './SessionTimer';

/**
 * Header component for Kiosk screens (Themes, Booth, Decorate, Download)
 * Matching Figma layout:
 * - Logo on top-left
 * - Centered divider line with pill badge (if title provided)
 * - Session timer on top-right
 */
export default function Header({ title, showTimer = true }) {
  return (
    <header className="w-full flex items-center justify-between gap-2 sm:gap-4 mb-4 sm:mb-6 select-none relative">
      {/* Top Left Logo */}
      <div className="flex-shrink-0">
        <Wordmark size="sm" to="/" />
      </div>

      {/* Centered pill label over divider line (as shown in Figma Screen 2) */}
      {title ? (
        <div className="hidden sm:flex flex-1 items-center justify-center relative mx-4">
          <div className="w-full h-[2px] bg-[#1F3A8A]/20 absolute top-1/2 -translate-y-1/2" />
          <span className="relative z-10 px-5 py-1.5 rounded-full bg-[#1F3A8A] text-white text-xs sm:text-sm font-fredoka font-semibold tracking-wide shadow-sm">
            {title}
          </span>
        </div>
      ) : (
        <div className="flex-1" />
      )}

      {/* Top Right Timer */}
      <div className="flex-shrink-0">
        {showTimer && <SessionTimer />}
      </div>
    </header>
  );
}
