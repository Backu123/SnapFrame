import React from 'react';
import { useNavigate } from 'react-router-dom';
import KioskCard from '../components/common/KioskCard';
import Header from '../components/common/Header';
import BottomNav from '../components/common/BottomNav';
import { LAYOUTS } from '../config';
import { useBoothStore } from '../store/useBoothStore';

/**
 * ThemeSelectionPage (Frame Layout Selection)
 * Allows guest to choose their photobooth frame layout:
 * - Layout C: 6x2 (Strip) 4 Pose
 * - Layout F: 6x4 (4R) 4 Pose (2x2 grid)
 * - Layout I: 6x4 (4R) 2 Pose (Split)
 * - Layout K: 6x4 (4R) 2 Pose (Portrait Duo)
 */
export default function ThemeSelectionPage() {
  const navigate = useNavigate();
  const selectedLayout = useBoothStore((s) => s.layout);
  const setLayout = useBoothStore((s) => s.setLayout);

  const handleSelectLayout = (layoutId) => {
    setLayout(layoutId);
  };

  const handleContinue = () => {
    if (selectedLayout) {
      navigate('/booth');
    }
  };

  return (
    <KioskCard maxWidth="max-w-5xl" className="min-h-[580px] justify-between">
      <Header title="Choose Your Frame Layout" />

      {/* 4 Layout Cards in a row matching photobooth template sheet */}
      <main className="my-auto py-3">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {LAYOUTS.map((item) => {
            const isSelected = selectedLayout === item.id;

            return (
              <div key={item.id} className="flex flex-col items-center">
                {/* Tall Layout Card */}
                <button
                  type="button"
                  onClick={() => handleSelectLayout(item.id)}
                  aria-pressed={isSelected}
                  className={`w-full h-72 sm:h-80 md:h-88 rounded-2xl flex flex-col items-center justify-between p-3.5 cursor-pointer transition-all duration-150 border-3 text-left relative overflow-hidden focus:outline-none focus:ring-4 focus:ring-blue-300 ${
                    isSelected
                      ? 'border-[#1F3A8A] bg-white shadow-xl scale-[1.03] ring-2 ring-[#4F86F7]'
                      : 'border-slate-300/80 bg-slate-100/70 hover:border-[#1F3A8A]/50 hover:bg-white/80 hover:shadow-md'
                  }`}
                >
                  {/* Card top badges */}
                  <div className="w-full flex items-center justify-between">
                    <span className="text-xs font-bold font-fredoka px-2.5 py-0.5 rounded-full bg-[#1F3A8A] text-white shadow-xs">
                      {item.name}
                    </span>
                    <span className="text-[11px] font-bold font-nunito text-[#1F3A8A] bg-blue-100 px-2 py-0.5 rounded-full">
                      {item.photoCount} Shots
                    </span>
                  </div>

                  {/* Visual Layout Mockup Diagram matching template sheet */}
                  <div className="w-full flex-1 my-2.5 rounded-xl bg-slate-200/90 flex items-center justify-center p-3 relative overflow-hidden border border-slate-300 shadow-inner">
                    
                    {/* LAYOUT C: 6x2 Strip 4 Pose */}
                    {item.id === '1' && (
                      <div className="w-16 h-48 bg-slate-900 rounded-md p-1.5 flex flex-col justify-between shadow-md border border-slate-700">
                        <div className="space-y-1">
                          <div className="w-full h-8 bg-white rounded-xs shadow-xs" />
                          <div className="w-full h-8 bg-white rounded-xs shadow-xs" />
                          <div className="w-full h-8 bg-white rounded-xs shadow-xs" />
                          <div className="w-full h-8 bg-white rounded-xs shadow-xs" />
                        </div>
                        <div className="text-[6px] text-white/80 font-fredoka text-center tracking-tighter truncate mt-1">
                          SnapFrame
                        </div>
                      </div>
                    )}

                    {/* LAYOUT F: 6x4 (4R) 4 Pose Grid (2x2) */}
                    {item.id === '2' && (
                      <div className="w-36 h-28 bg-slate-900 rounded-md p-2 flex flex-col justify-between shadow-md border border-slate-700">
                        <div className="grid grid-cols-2 gap-1.5 flex-1">
                          <div className="w-full h-10 bg-white rounded-xs shadow-xs" />
                          <div className="w-full h-10 bg-white rounded-xs shadow-xs" />
                          <div className="w-full h-10 bg-white rounded-xs shadow-xs" />
                          <div className="w-full h-10 bg-white rounded-xs shadow-xs" />
                        </div>
                        <div className="text-[6px] text-white/80 font-fredoka text-center tracking-tighter mt-1">
                          SnapFrame • 4 Pose Grid
                        </div>
                      </div>
                    )}

                    {/* LAYOUT I: 6x4 (4R) 2 Pose Split */}
                    {item.id === '3' && (
                      <div className="w-36 h-28 bg-slate-900 rounded-md p-2 flex items-center justify-between shadow-md border border-slate-700 gap-1.5">
                        <div className="w-1/2 flex flex-col gap-1.5 h-full justify-center">
                          <div className="w-full h-10 bg-white rounded-xs shadow-xs" />
                          <div className="w-full h-10 bg-white rounded-xs shadow-xs" />
                        </div>
                        <div className="w-1/2 h-full flex flex-col items-center justify-center p-1 border border-white/20 rounded-xs bg-slate-800/80 text-center">
                          <span className="text-[7px] font-fredoka text-rose-300">SnapFrame</span>
                          <span className="text-[5px] text-white/70 font-nunito mt-0.5">2 Pose Split</span>
                        </div>
                      </div>
                    )}

                    {/* LAYOUT K: 6x4 (4R) 2 Pose Portrait */}
                    {item.id === '4' && (
                      <div className="w-24 h-36 bg-slate-900 rounded-md p-2 flex flex-col justify-between shadow-md border border-slate-700">
                        <div className="space-y-1.5 flex-1 flex flex-col justify-center">
                          <div className="w-full h-12 bg-white rounded-xs shadow-xs" />
                          <div className="w-full h-12 bg-white rounded-xs shadow-xs" />
                        </div>
                        <div className="text-[7px] text-white/80 font-fredoka text-center tracking-tighter mt-1">
                          SnapFrame
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Card Name & Subtitle */}
                  <div className="w-full text-center">
                    <h3 className="font-fredoka font-bold text-base sm:text-lg text-[#1F3A8A] leading-tight">
                      {item.title}
                    </h3>
                    <p className="text-[11px] font-nunito text-slate-500 font-semibold mt-0.5">
                      {item.sizeLabel}
                    </p>
                  </div>
                </button>

                {/* Radio Circle Indicator below each card (as in Figma) */}
                <button
                  type="button"
                  onClick={() => handleSelectLayout(item.id)}
                  aria-label={`Select ${item.title}`}
                  className="mt-3 flex items-center justify-center w-7 h-7 rounded-full border-2 border-[#1F3A8A] bg-white cursor-pointer transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  {isSelected && (
                    <div className="w-3.5 h-3.5 rounded-full bg-[#1F3A8A] animate-in zoom-in-50 duration-150" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </main>

      {/* Bottom Navigation */}
      <BottomNav
        onBack={() => navigate('/')}
        onContinue={handleContinue}
        continueDisabled={!selectedLayout}
      />
    </KioskCard>
  );
}
