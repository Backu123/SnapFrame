import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import KioskCard from '../components/common/KioskCard';
import Header from '../components/common/Header';
import BottomNav from '../components/common/BottomNav';
import ShutterButton from '../components/common/ShutterButton';
import { useBoothStore } from '../store/useBoothStore';

/**
 * PhotoboothPage (Screen 3 in Figma)
 * 2-Column Layout:
 * - Left: Mirrored live camera, countdown overlay, flash effect, flip camera toggle, shutter button
 * - Right: Consistent image rack matching the chosen layout's shot count (2 or 4) with retake support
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
  const photos = useBoothStore((s) => s.photos);
  const setPhoto = useBoothStore((s) => s.setPhoto);
  const clearPhoto = useBoothStore((s) => s.clearPhoto);
  const activeSlotIndex = useBoothStore((s) => s.activeSlotIndex);
  const setActiveSlotIndex = useBoothStore((s) => s.setActiveSlotIndex);

  // Local camera & capture state
  const [cameraError, setCameraError] = useState(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [facingMode, setFacingMode] = useState('user'); // 'user' (front) or 'environment' (back)
  const [countdown, setCountdown] = useState(null); // null or 10..1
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

    // Convert to image URL
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    setPhoto(targetSlot, dataUrl);
  }, [facingMode, setPhoto]);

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

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setPhoto(targetSlot, dataUrl);
  };

  // Run the 10-second countdown and take shot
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

  // Check if all required photos for the selected layout are taken
  const allPhotosTaken = photos.every((p) => p !== null);

  return (
    <KioskCard maxWidth="max-w-5xl" className="justify-between py-4 sm:py-5">
      {/* Top Header with Logo and Timer */}
      <Header />

      {/* Main 2-Column Photobooth Section */}
      <main className="my-auto py-1">
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_180px] lg:grid-cols-[minmax(0,1fr)_200px] gap-4 sm:gap-5 items-stretch">
          {/* COLUMN 1: Live Mirrored Camera Viewport & Shutter */}
          <section className="flex flex-col items-center min-w-0">
            <div className="w-full bg-white rounded-2xl border-3 border-[#1F3A8A] overflow-hidden shadow-sm flex flex-col">

              {/* Camera Video Area (capped to viewport height so the full booth fits on screen) */}
              <div className="relative w-full aspect-[4/3] max-h-[54vh] bg-slate-900 flex items-center justify-center overflow-hidden">
                {/* Live Video Element (playsInline & muted required for iOS/Safari) */}
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  autoPlay
                  style={{
                    transform: facingMode === 'user' ? 'scaleX(-1)' : 'none',
                  }}
                  className="w-full h-full object-cover"
                />

                {/* Flip Camera Button (floating top-right inside viewport) */}
                {!cameraError && (
                  <button
                    type="button"
                    onClick={toggleFacingMode}
                    aria-label="Switch front or back camera"
                    title="Switch front/back camera"
                    className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/55 hover:bg-black/75 text-white text-xs font-nunito font-bold backdrop-blur-xs transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                      <path d="M3 3v5h5" />
                      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                      <path d="M16 16h5v5" />
                    </svg>
                    <span>Flip</span>
                  </button>
                )}

                {/* White Flash Effect on Photo Capture */}
                {isFlashing && (
                  <div className="absolute inset-0 bg-white z-30 pointer-events-none animate-flash" />
                )}

                {/* Circular Countdown Overlay */}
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
              <div className="bg-slate-100 border-t-2 border-slate-200 py-1.5 flex flex-col items-center justify-center relative">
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
                <span className="text-xs font-nunito text-slate-500 mt-0.5 text-center px-2">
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

          {/* COLUMN 2: Consistent Images Rack (matches camera height, scrolls internally) */}
          <section className="md:relative flex flex-col">
            <div className="bg-white rounded-2xl border-3 border-[#1F3A8A] p-3 shadow-sm flex flex-col max-h-[380px] md:max-h-none md:absolute md:inset-0">
              {/* Uniform single-line header */}
              <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-200 shrink-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <h2 className="font-fredoka font-bold text-sm sm:text-base text-[#1F3A8A]">
                    Images
                  </h2>
                </div>
                <span className="text-[11px] font-bold font-nunito px-2 py-0.5 rounded-full bg-blue-100 text-[#1F3A8A] whitespace-nowrap shrink-0">
                  {photos.filter(Boolean).length} / {photos.length}
                </span>
              </div>

              {/* Consistent photo slots (uniform aspect-[4/3], spacing, and borders across all layouts) */}
              <div className="grid grid-cols-2 md:grid-cols-1 gap-2.5 flex-1 min-h-0 overflow-y-auto slim-scroll p-0.5 pr-1 content-start">
                {photos.map((photoUrl, idx) => {
                  const isFilled = photoUrl !== null;
                  const isCurrentSlot = activeSlotIndex === idx;

                  return (
                    <div
                      key={idx}
                      className={`relative w-full aspect-[4/3] rounded-xl border-2 overflow-hidden flex items-center justify-center transition-colors shrink-0 ${
                        isCurrentSlot
                          ? 'border-rose-400 bg-rose-50/40'
                          : isFilled
                            ? 'border-[#1F3A8A]/40 bg-white'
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
                            className="absolute inset-0 bg-black/45 opacity-0 hover:opacity-100 focus:opacity-100 transition-opacity flex flex-col items-center justify-center text-white cursor-pointer font-fredoka font-bold text-xs"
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
                  className="mt-3 shrink-0 py-1.5 px-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-nunito text-slate-600 text-center cursor-pointer transition-colors"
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
