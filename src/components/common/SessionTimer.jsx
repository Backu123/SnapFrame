import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBoothStore } from '../../store/useBoothStore';
import Button from './Button';

/**
 * SessionTimer component
 * 
 * Shows a circular countdown badge in the top right header (as in Figma).
 * Also handles the inactivity modal when the timer reaches 0.
 * 
 * REACT PATTERN NOTE:
 * We use `useEffect` with `setInterval` to tick the countdown every second.
 * Notice the `return () => clearInterval(interval);` cleanup function:
 * this is critical in React so we don't leave zombie timers running in the
 * background when the component unmounts or re-renders!
 */
export default function SessionTimer() {
  const navigate = useNavigate();
  const sessionSeconds = useBoothStore((s) => s.sessionSeconds);
  const isSessionModalOpen = useBoothStore((s) => s.isSessionModalOpen);
  const graceSeconds = useBoothStore((s) => s.graceSeconds);
  const decrementSessionTimer = useBoothStore((s) => s.decrementSessionTimer);
  const keepSessionAlive = useBoothStore((s) => s.keepSessionAlive);

  // Set up 1-second ticking interval
  useEffect(() => {
    const timer = setInterval(() => {
      decrementSessionTimer();
    }, 1000);

    // CLEANUP: always clear intervals on unmount to avoid memory leaks
    return () => clearInterval(timer);
  }, [decrementSessionTimer]);

  // If grace period expires and modal was open, navigate home
  useEffect(() => {
    if (isSessionModalOpen && graceSeconds <= 0) {
      navigate('/');
    }
  }, [isSessionModalOpen, graceSeconds, navigate]);

  return (
    <>
      {/* Figma circular timer badge (e.g. "99") */}
      <div
        className="flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-[#1F3A8A] bg-white font-fredoka font-bold text-base sm:text-lg text-[#1F3A8A] shadow-sm select-none"
        title="Session time remaining"
        aria-label={`Session timer: ${sessionSeconds} seconds remaining`}
      >
        {sessionSeconds}
      </div>

      {/* "Still there?" Inactivity Grace Modal */}
      {isSessionModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="session-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
        >
          <div className="bg-white border-4 border-[#1F3A8A] rounded-3xl p-6 sm:p-8 max-w-sm w-full text-center shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="text-4xl mb-3">👋</div>
            <h2 id="session-modal-title" className="text-2xl font-fredoka font-bold text-[#1F3A8A] mb-2">
              Still there?
            </h2>
            <p className="text-sm text-gray-600 font-nunito mb-4">
              Your photobooth session will reset in{' '}
              <span className="font-bold text-rose-500 font-fredoka text-lg">{graceSeconds}</span> seconds to keep the booth ready for the next guest!
            </p>
            <div className="flex flex-col gap-2">
              <Button
                variant="pink"
                size="md"
                onClick={keepSessionAlive}
                className="w-full"
              >
                I'm Still Here! ✨
              </Button>
              <button
                type="button"
                onClick={() => {
                  useBoothStore.getState().resetSession();
                  navigate('/');
                }}
                className="text-xs text-gray-400 hover:text-gray-600 underline mt-2 py-1 cursor-pointer"
              >
                Reset and start over
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
