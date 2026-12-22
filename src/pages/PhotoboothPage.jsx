import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import KioskCard from '../components/common/KioskCard';
import Header from '../components/common/Header';
import BottomNav from '../components/common/BottomNav';
import ShutterButton from '../components/common/ShutterButton';
import { FILTERS } from '../config';
import { useBoothStore } from '../store/useBoothStore';
import { applyImageFilterToCanvas } from '../utils/filterProcessor';

/**
 * PhotoboothPage (Screen 3 in Figma)
 * 3-Column Layout:
 * - Left: Filter picker (None, B&W, Vintage, Cool, Warm)
 * - Center: Mirrored live camera, countdown overlay, flash effect, shutter button
 * - Right: 4-slot image rack with retake capabilities
 * 
 * REACT PATTERN EXPLANATIONS:
 * 1. `useRef` for `videoRef`:
 *    Stores direct reference to the HTML <video> DOM element without causing re-renders.
 * 2. `streamRef`:
 *    Keeps track of active MediaStream tracks so we can cleanly stop them on unmount.
 * 3. `useEffect` cleanup:
 *    Ensures camera stream hardware light turns OFF immediately when navigating away.
 */
export default function PhotoboothPage() {
  const navigate = useNavigate();

  // Zustand global booth state
  const layout = useBoothStore((s) => s.layout);
  const selectedFilter = useBoothStore((s) => s.filter);
  const setFilter = useBoothStore((s) => s.setFilter);
  const photos = useBoothStore((s) => s.photos);
  const setPhoto = useBoothStore((s) => s.setPhoto);
  const clearPhoto = useBoothStore((s) => s.clearPhoto);
  const activeSlotIndex = useBoothStore((s) => s.activeSlotIndex);
  const setActiveSlotIndex = useBoothStore((s) => s.setActiveSlotIndex);

  // Local camera & capture state
  const [cameraError, setCameraError] = useState(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [facingMode, setFacingMode] = useState('user'); // 'user' (front) or 'environment' (back)
  const [countdown, setCountdown] = useState(null); // null or 3, 2, 1
  const [isFlashing, setIsFlashing] = useState(false);
  const [isSequenceRunning, setIsSequenceRunning] = useState(false);
  const [slotToRetake, setSlotToRetake] = useState(null);

  // DOM refs
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const countdownIntervalRef = useRef(null);

  // Handle camera start & clean unmount
  useEffect(() => {
    let isCancelled = false;

    async function initCamera() {
      // Stop existing tracks if any
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('Camera access is not supported by your browser.');
        }

        const constraints = {
          audio: false,
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        if (isCancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            if (!isCancelled) {
              videoRef.current?.play().catch(() => {});
              setIsCameraReady(true);
              setCameraError(null);
            }
          };
        }
      } catch (err) {
        console.warn('Camera initialization notice:', err);
        if (!isCancelled) {
          setIsCameraReady(false);
          if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
            setCameraError('Camera permission was denied. Please allow camera access in your browser settings.');
          } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
            setCameraError('No camera found on this device. You can test using the sample photo generator below.');
          } else {
            setCameraError('Unable to start camera. You can still test using the sample photo button below.');
          }
        }
      }
    }

    initCamera();

    // REACT CLEANUP: Stop camera hardware when leaving this page!
    return () => {
      isCancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, [facingMode]);

  // Manual retry handler
  const retryCamera = () => {
    setFacingMode((prev) => (prev === 'user' ? 'user' : 'environment'));
  };

  // Toggle front / back camera on mobile devices
  const toggleFacingMode = () => {
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
  };

  // Helper to capture current frame to dataURL
  const captureFrame = useCallback((targetSlot) => {
    const video = videoRef.current;
    if (!video) return;

    // Trigger flash animation
    setIsFlashing(true);
    setTimeout(() => setIsFlashing(false), 450);

    // Use an offscreen canvas for rendering
    const canvas = document.createElement('canvas');
    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // If front camera, mirror image to match preview
    if (facingMode === 'user') {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }

    // Draw video frame
    ctx.drawImage(video, 0, 0, width, height);

    // Reset transform matrix before pixel processing
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // Apply Safari-safe pixel filter transformation!
    applyImageFilterToCanvas(ctx, width, height, selectedFilter);

    // Convert to image URL
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    setPhoto(targetSlot, dataUrl);
  }, [facingMode, selectedFilter, setPhoto]);

  // Generate fallback cute placeholder shot for testing without webcam
  const handleGenerateSamplePhoto = (targetSlot) => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');

    // Fun sample backdrop
    const gradients = [
      ['#FBCFE8', '#F472B6'],
      ['#BAE6FD', '#38BDF8'],
      ['#DDD6FE', '#A78BFA'],
      ['#FEF08A', '#FACC15'],
    ];
    const pair = gradients[targetSlot % gradients.length];
    const grad = ctx.createLinearGradient(0, 0, 640, 480);
    grad.addColorStop(0, pair[0]);
    grad.addColorStop(1, pair[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 480);

    // Cute emoji face in center
    ctx.font = '100px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const emojis = ['🥰', '✌️', '✨', '📸'];
    ctx.fillText(emojis[targetSlot % emojis.length], 320, 220);

    // Text caption
    ctx.font = 'bold 32px Fredoka, sans-serif';
    ctx.fillStyle = '#1F3A8A';
    ctx.fillText(`SnapFrame Pose #${targetSlot + 1}`, 320, 340);

    applyImageFilterToCanvas(ctx, 640, 480, selectedFilter);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setPhoto(targetSlot, dataUrl);
  };

  // Run the 3-second countdown and take shot
  const triggerCaptureForSlot = (targetSlot, continueSequence = false) => {
    if (countdown !== null) return; // Already counting down

    let count = 10;
    setCountdown(count);

    countdownIntervalRef.current = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
      } else {
        // Countdown reached 0 -> Take photo!
        clearInterval(countdownIntervalRef.current);
        setCountdown(null);

        if (isCameraReady && videoRef.current) {
          captureFrame(targetSlot);
        } else {
          // Camera not available: generate sample photo
          handleGenerateSamplePhoto(targetSlot);
        }

        // If in sequence and more empty slots remain, schedule next countdown
        if (continueSequence) {
          const nextSlot = targetSlot + 1;
          if (nextSlot < photos.length) {
            setActiveSlotIndex(nextSlot);
            setTimeout(() => {
              triggerCaptureForSlot(nextSlot, true);
            }, 1200); // Brief pause between shots
          } else {
            setIsSequenceRunning(false);
          }
        } else {
          setIsSequenceRunning(false);
          setSlotToRetake(null);
        }
      }
    }, 1000);
  };

  // Main shutter click handler
  const handleShutterClick = () => {
    if (countdown !== null) return;

    if (slotToRetake !== null) {
      // Retaking a specific slot
      triggerCaptureForSlot(slotToRetake, false);
    } else {
      // Find first unfilled slot
      const firstEmpty = photos.findIndex((p) => p === null);
      if (firstEmpty !== -1) {
        setIsSequenceRunning(true);
        setActiveSlotIndex(firstEmpty);
        triggerCaptureForSlot(firstEmpty, true);
      } else {
        // All slots filled: retake the last active one
        triggerCaptureForSlot(activeSlotIndex, false);
      }
    }
  };

  // Check if all 4 photos are ready
  const allPhotosTaken = photos.every((p) => p !== null);

  // Get active CSS filter string for live video preview
  const currentFilterObj = FILTERS.find((f) => f.id === selectedFilter) || FILTERS[0];

  return (
    <KioskCard maxWidth="max-w-6xl" className="min-h-[620px] justify-between">
      {/* Top Header with Logo and Timer */}
      <Header />

      {/* Main 3-Column Photobooth Section */}
      <main className="my-auto py-2">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 items-stretch">
          
          {/* COLUMN 1: Choose Your Filter (Figma Left Column) */}
          <section className="md:col-span-3 flex flex-col justify-start">
            <div className="bg-white rounded-2xl border-3 border-[#1F3A8A] p-4 shadow-sm flex flex-col h-full">
              <h2 className="font-fredoka font-bold text-center text-base sm:text-lg text-[#1F3A8A] mb-4 pb-2 border-b border-slate-200">
                Choose Your Filter
              </h2>

              <div className="flex flex-col gap-2.5 flex-1 justify-center">
                {FILTERS.map((f) => {
                  const isSelected = selectedFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFilter(f.id)}
                      className={`w-full py-2.5 px-4 rounded-xl font-fredoka font-medium text-sm sm:text-base border-2 transition-all cursor-pointer text-center focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                        isSelected
                          ? 'border-[#1F3A8A] bg-[#1F3A8A] text-white shadow-md scale-[1.02]'
                          : 'border-slate-300 bg-slate-50 text-[#1F3A8A] hover:bg-white hover:border-[#1F3A8A]/50'
                      }`}
                    >
                      {f.name}
                    </button>
                  );
                })}
              </div>

              {/* Front/Back camera toggle button for phones/tablets */}
              <button
                type="button"
                onClick={toggleFacingMode}
                className="mt-4 py-2 px-3 rounded-xl border border-slate-300 text-xs font-nunito font-bold text-[#1F3A8A] bg-slate-100 hover:bg-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                title="Switch front/back camera"
              >
                Flip Camera
              </button>
            </div>
          </section>

          {/* COLUMN 2: Live Mirrored Camera Viewport & Shutter (Figma Center Column) */}
          <section className="md:col-span-6 flex flex-col items-center">
            <div className="w-full bg-white rounded-2xl border-3 border-[#1F3A8A] overflow-hidden shadow-sm flex flex-col">
              
              {/* Camera Video Area */}
              <div className="relative w-full aspect-[4/3] bg-slate-900 flex items-center justify-center overflow-hidden">
                {/* Live Video Element (playsInline & muted required for iOS/Safari) */}
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  autoPlay
                  style={{
                    filter: currentFilterObj.css,
                    transform: facingMode === 'user' ? 'scaleX(-1)' : 'none',
                  }}
                  className="w-full h-full object-cover transition-all"
                />

                {/* White Flash Effect on Photo Capture */}
                {isFlashing && (
                  <div className="absolute inset-0 bg-white z-30 pointer-events-none animate-flash" />
                )}

                {/* Circular Countdown Overlay (as shown in Figma: circular badge in center) */}
                {countdown !== null && (
                  <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/25">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-[#1F3A8A] bg-white flex items-center justify-center shadow-2xl animate-ping-once">
                      <span className="font-fredoka font-bold text-4xl sm:text-5xl text-[#1F3A8A]">
                        {countdown}
                      </span>
                    </div>
                  </div>
                )}

                {/* Camera Error or Permission Notice */}
                {cameraError && (
                  <div className="absolute inset-0 z-20 bg-slate-900/90 text-white p-6 flex flex-col items-center justify-center text-center">
                    <span className="text-3xl mb-2">📷</span>
                    <p className="text-sm font-nunito mb-3 max-w-xs">{cameraError}</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      <button
                        type="button"
                        onClick={retryCamera}
                        className="px-3 py-1.5 rounded-full bg-blue-500 text-xs font-bold hover:bg-blue-600 cursor-pointer"
                      >
                        Retry Camera
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGenerateSamplePhoto(activeSlotIndex)}
                        className="px-3 py-1.5 rounded-full bg-rose-500 text-xs font-bold hover:bg-rose-600 cursor-pointer"
                      >
                        Use Sample Photo
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Shutter Tray Bar matching Figma */}
              <div className="bg-slate-100 border-t-2 border-slate-200 py-2 flex flex-col items-center justify-center relative">
                {slotToRetake !== null && (
                  <div className="text-xs font-bold text-rose-600 font-nunito mb-1">
                    Retaking Shot #{slotToRetake + 1}
                  </div>
                )}
                <ShutterButton
                  onClick={handleShutterClick}
                  disabled={countdown !== null}
                  isCountingDown={countdown !== null}
                />
                <span className="text-xs font-nunito text-slate-500 mt-1">
                  {countdown !== null
                    ? 'Get ready to smile!'
                    : isSequenceRunning
                      ? 'Continuous capture in progress...'
                      : slotToRetake !== null
                        ? `Tap shutter to retake shot #${slotToRetake + 1}`
                        : allPhotosTaken
                          ? `All ${photos.length} photos taken! You can continue or tap a photo to retake.`
                          : 'Tap to take photo (10s)'}
                </span>
              </div>
            </div>
          </section>

          {/* COLUMN 3: Images Rack (Figma Right Column) */}
          <section className="md:col-span-3 flex flex-col justify-start">
            <div className="bg-white rounded-2xl border-3 border-[#1F3A8A] p-4 shadow-sm flex flex-col h-full">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200">
                <div className="flex items-center gap-1.5">
                  <h2 className="font-fredoka font-bold text-base sm:text-lg text-[#1F3A8A]">
                    Images
                  </h2>
                  <span className="text-[10px] font-fredoka px-2 py-0.5 rounded-full bg-slate-800 text-white">
                    Layout {layout}
                  </span>
                </div>
                <span className="text-xs font-bold font-nunito px-2 py-0.5 rounded-full bg-blue-100 text-[#1F3A8A]">
                  {photos.filter(Boolean).length} / {photos.length}
                </span>
              </div>

              {/* 4 Photo Slots */}
              <div className="grid grid-cols-2 md:grid-cols-1 gap-2.5 flex-1">
                {photos.map((photoUrl, idx) => {
                  const isFilled = photoUrl !== null;
                  const isCurrentSlot = activeSlotIndex === idx;

                  return (
                    <div
                      key={idx}
                      className={`relative aspect-[4/3] rounded-xl border-2 overflow-hidden flex items-center justify-center transition-all ${
                        isCurrentSlot
                          ? 'border-rose-400 ring-2 ring-rose-200'
                          : isFilled
                            ? 'border-[#1F3A8A]/40'
                            : 'border-dashed border-slate-300 bg-slate-50'
                      }`}
                    >
                      {isFilled ? (
                        <>
                          <img
                            src={photoUrl}
                            alt={`Shot ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          {/* Retake Overlay on filled slots */}
                          <button
                            type="button"
                            onClick={() => {
                              setSlotToRetake(idx);
                              setActiveSlotIndex(idx);
                              clearPhoto(idx);
                            }}
                            className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 focus:opacity-100 transition-opacity flex flex-col items-center justify-center text-white cursor-pointer font-fredoka font-bold text-xs"
                            title={`Retake shot #${idx + 1}`}
                          >
                            <span>Retake</span>
                          </button>
                        </>
                      ) : (
                        <div className="flex flex-col items-center justify-center text-slate-400">
                          <span className="font-fredoka font-bold text-sm">#{idx + 1}</span>
                          <span className="text-[10px] font-nunito">Empty</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Quick sample photo fill button for development testing */}
              {!allPhotosTaken && (
                <button
                  type="button"
                  onClick={() => {
                    photos.forEach((p, i) => {
                      if (!p) handleGenerateSamplePhoto(i);
                    });
                  }}
                  className="mt-3 py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-nunito text-slate-600 text-center cursor-pointer transition-colors"
                >
                  Fill empty slots for quick test
                </button>
              )}
            </div>
          </section>

        </div>
      </main>

      {/* Bottom Navigation */}
      <BottomNav
        onBack={() => navigate('/themes')}
        onContinue={() => navigate('/design')}
        continueDisabled={!allPhotosTaken}
        continueText="Continue"
      />
    </KioskCard>
  );
}
