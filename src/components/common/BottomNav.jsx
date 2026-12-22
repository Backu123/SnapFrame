import React from 'react';
import Button from './Button';

/**
 * BottomNav component
 * Standard bottom navigation row for Kiosk screens:
 * - Left: "Go Back" button with '<' indicator
 * - Right: "Continue" button with '>>' indicator
 */
export default function BottomNav({
  onBack,
  onContinue,
  continueText = 'Continue',
  backText = 'Return',
  continueDisabled = false,
  continueIcon = '»',
  backIcon = '«',
  className = '',
}) {
  return (
    <footer className={`w-full flex items-center justify-between mt-4 sm:mt-6 pt-3 border-t border-[#1F3A8A]/10 ${className}`}>
      {onBack ? (
        <Button
          variant="pink"
          size="sm"
          onClick={onBack}
          iconLeft={<span className="text-sm font-bold">{backIcon}</span>}
          className="text-xs sm:text-base px-4 sm:px-6"
        >
          {backText}
        </Button>
      ) : (
        <div />
      )}

      {onContinue ? (
        <Button
          variant="pink"
          size="sm"
          onClick={onContinue}
          disabled={continueDisabled}
          iconRight={<span className="text-sm font-bold">{continueIcon}</span>}
          className="text-xs sm:text-base px-5 sm:px-7"
        >
          {continueText}
        </Button>
      ) : (
        <div />
      )}
    </footer>
  );
}
