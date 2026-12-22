import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import KioskCard from '../components/common/KioskCard';
import Wordmark from '../components/common/Wordmark';
import Button from '../components/common/Button';
import { useBoothStore } from '../store/useBoothStore';

export default function FrontPage() {
  const navigate = useNavigate();
  const resetSession = useBoothStore((s) => s.resetSession);

  // Whenever returning to the front page, ensure kiosk state is fresh
  useEffect(() => {
    resetSession();
  }, [resetSession]);

  return (
    <KioskCard maxWidth="max-w-4xl" className="min-h-[520px] justify-between items-center text-center py-12 sm:py-20 relative overflow-hidden">
      {/* Decorative subtle backdrop shapes */}
      <div className="absolute top-9 left-8 text-2xl select-none opacity-70 animate-bounce">
        <img src="icons/Stitch.ico" alt="" className="w-12 h-12" />
      </div>
      <div className="absolute top-10 right-10 text-3xl select-none opacity-70 animate-bounce">
        <img src="/icons/boy-head.svg" alt="Boy Avatar" className="w-10 h-10 drop-shadow-md" />
      </div>
      <div className="absolute bottom-8 left-12 text-2xl select-none opacity-70 animate-bounce">
        <img src="/icons/girl-head.svg" alt="Girl Avatar" className="w-10 h-10 drop-shadow-md" />
      </div>
      <div className="absolute bottom-6 right-10 text-2xl select-none opacity-70 animate-bounce">
        <img src="icons/Stitch2.png" alt="" className="w-16 h-16" />
      </div>

      <div className="my-auto flex flex-col items-center justify-center space-y-6 sm:space-y-8 z-10 w-full px-4">
        {/* Wordmark sticker style */}
        <div className="transition-transform duration-300 hover:scale-105 cursor-default">
          <Wordmark size="xl" />
        </div>

        {/* Tagline */}
        <p className="text-xl sm:text-2xl font-nunito font-bold text-[#1F3A8A] tracking-wide">
          Snap. Smile. Enjoy.
        </p>

        {/* Tap to Start Action Button */}
        <div className="pt-2">
          <Button
            variant="hero"
            size="lg"
            onClick={() => navigate('/themes')}
            className="text-lg sm:text-2xl px-10 sm:px-14 py-4 sm:py-5"
            iconRight={
              <svg className="w-6 h-6 inline-block transition-colors duration-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            }
          >
            Tap to Start
          </Button>
        </div>
      </div>

      {/* Subtle footer credit / kiosk watermark */}
      <div className="text-xs font-nunito text-[#1F3A8A]/50 select-none z-10">
        Capture Every Moment Together!
      </div>
    </KioskCard>
  );
}
