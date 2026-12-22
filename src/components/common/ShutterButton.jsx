import React from 'react';

/**
 * ShutterButton component
 * Large circular capture button matching the Figma Photobooth center controller.
 */
export default function ShutterButton({ onClick, disabled = false, isCountingDown = false }) {
  return (
    <div className="flex items-center justify-center p-3">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled || isCountingDown}
        aria-label="Capture photo"
        className={`relative flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-white/80 shadow-lg cursor-pointer transition-all duration-100 ${
          disabled
            ? 'opacity-40 cursor-not-allowed bg-gray-300'
            : isCountingDown
              ? 'animate-pulse bg-rose-400 ring-8 ring-rose-200'
              : 'bg-rose-500 hover:bg-rose-600 active:scale-95 ring-4 ring-rose-200 shadow-rose-900/30'
        }`}
      >
        {/* Inner concentric ring */}
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-white/90 flex items-center justify-center">
          {/* Camera icon / dot */}
          <div className="w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow-inner">
            <svg
              className="w-5 h-5 text-rose-500"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
              <circle cx="12" cy="13" r="3" />
            </svg>
          </div>
        </div>
      </button>
    </div>
  );
}
