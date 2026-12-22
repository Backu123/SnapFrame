import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import KioskCard from '../components/common/KioskCard';
import Header from '../components/common/Header';
import BottomNav from '../components/common/BottomNav';
import Button from '../components/common/Button';
import { useBoothStore } from '../store/useBoothStore';
import { composeStripToBlob } from '../utils/stripComposer';
import { uploadStrip } from '../services/stripService';

/**
 * DownloadPage (Screen 4 in Figma: "Download Image")
 * 
 * Layout:
 * - Left Card: "Image Preview" showing final rendered strip
 * - Right Card: Dashed container with QR code pointing to ${origin}/strip/${id}
 *   and caption "Scan To Download Image"
 * - Action buttons: "Download PNG", "Share", and "Done" (resets session and returns to /)
 */
export default function DownloadPage() {
  const navigate = useNavigate();

  // Zustand Store
  const layout = useBoothStore((s) => s.layout);
  const theme = useBoothStore((s) => s.theme);
  const photos = useBoothStore((s) => s.photos);
  const stickers = useBoothStore((s) => s.stickers);
  const resetSession = useBoothStore((s) => s.resetSession);

  // Local rendered state
  const [renderedUrl, setRenderedUrl] = useState(null);
  const [stripId, setStripId] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [isComposing, setIsComposing] = useState(true);
  const [isUploading, setIsUploading] = useState(true);
  const [shareSuccess, setShareSuccess] = useState(false);
  const hasUploadedRef = useRef(false);
  // Render composite strip & upload to service on mount
  useEffect(() => {
    if (hasUploadedRef.current) return;
    hasUploadedRef.current = true;
    let isMounted = true;

    async function generateAndUpload() {
      setIsComposing(true);
      setIsUploading(true);
      setUploadError(null);
      try {
        const { blob, url } = await composeStripToBlob({
          layoutId: layout,
          themeId: theme,
          photos,
          stickers,
        });

        if (!isMounted) return;

        // Show the preview immediately once the local canvas finishes
        setRenderedUrl(url);
        setIsComposing(false);

        // Upload compressed strip in the background for the QR code
        const uploadResult = await uploadStrip(blob, {
          theme,
          caption: 'My SnapFrame Strip',
        });

        if (isMounted) {
          setStripId(uploadResult.id);
          setIsUploading(false);
        }
      } catch (err) {
        console.error('Failed to compose or upload strip:', err);
        if (isMounted) {
          setUploadError(err.message || 'Could not upload strip to cloud.');
          setIsComposing(false);
          setIsUploading(false);
        }
      }
    }

    generateAndUpload();

    return () => {
      isMounted = false;
    };
  }, [layout, theme, photos, stickers]);

  // Direct download PNG button
  const handleDownloadPNG = () => {
    if (!renderedUrl) return;
    const link = document.createElement('a');
    link.href = renderedUrl;
    link.download = `snapframe-${stripId || 'strip'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Share via Web Share API or copy link fallback
  const shareTargetUrl = stripId
    ? `${window.location.origin}/strip/${stripId}`
    : window.location.href;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My SnapFrame Photobooth Strip',
          text: 'Check out our cute photo strip from SnapFrame!',
          url: shareTargetUrl,
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.warn('Share error:', err);
        }
      }
    } else {
      // Fallback: copy link to clipboard
      try {
        await navigator.clipboard.writeText(shareTargetUrl);
        setShareSuccess(true);
        setTimeout(() => setShareSuccess(false), 2500);
      } catch {
        alert(`Share link: ${shareTargetUrl}`);
      }
    }
  };

  // Done button handler: resets session and returns to front page
  const handleDone = () => {
    resetSession();
    navigate('/');
  };

  return (
    <KioskCard maxWidth="max-w-5xl" className="min-h-[620px] justify-between">
      {/* Header */}
      <Header title="Download Your Strip" />

      {/* Main 2-Card Layout matching Figma */}
      <main className="my-auto py-2">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          
          {/* LEFT CARD: Image Preview */}
          <section className="bg-white rounded-2xl border-3 border-[#1F3A8A] p-5 shadow-sm flex flex-col items-center">
            <h2 className="font-fredoka font-bold text-lg text-[#1F3A8A] mb-4 self-start">
              Image Preview
            </h2>

            <div className="flex-1 w-full flex items-center justify-center p-4 bg-slate-50/70 rounded-xl border border-slate-200 min-h-[360px]">
              {isComposing ? (
                <div className="flex flex-col items-center justify-center text-slate-500">
                  <div className="w-10 h-10 border-4 border-[#4F86F7] border-t-transparent rounded-full animate-spin mb-3" />
                  <span className="font-fredoka text-sm">Developing your photo strip... ✨</span>
                </div>
              ) : renderedUrl ? (
                /* Strip preview card tilted slightly as portrayed in Figma */
                <div className="transform -rotate-2 hover:rotate-0 transition-transform duration-300 max-h-[380px] drop-shadow-xl">
                  <img
                    src={renderedUrl}
                    alt="SnapFrame Final Strip"
                    className="max-h-[380px] w-auto rounded-lg shadow-md border-2 border-white"
                  />
                </div>
              ) : (
                <div className="text-slate-400 font-nunito text-sm">Unable to render preview.</div>
              )}
            </div>

            {/* Quick PNG download button */}
            <div className="w-full mt-4">
              <Button
                variant="pink"
                size="md"
                onClick={handleDownloadPNG}
                disabled={isComposing || !renderedUrl}
                className="w-full"
                iconLeft={<span className="text-lg"></span>}
              >
                Download PNG
              </Button>
            </div>
          </section>

          {/* RIGHT CARD: QR Code & Share (Figma dashed box) */}
          <section className="bg-white rounded-2xl border-3 border-[#1F3A8A] p-5 shadow-sm flex flex-col items-center justify-between">
            <h2 className="font-fredoka font-bold text-lg text-[#1F3A8A] self-start">
              Get Your Photos
            </h2>

            {/* Dashed Border Container for QR Code */}
            <div className="my-auto flex flex-col items-center justify-center p-6 sm:p-8 border-3 border-dashed border-slate-400 rounded-2xl bg-slate-50/60 max-w-[280px] w-full text-center">
              {isUploading ? (
                <div className="w-40 h-40 flex flex-col items-center justify-center gap-2">
                  <div className="w-8 h-8 border-3 border-[#1F3A8A] border-t-transparent rounded-full animate-spin" />
                  <span className="text-[11px] font-nunito text-slate-500">Creating QR link...</span>
                </div>
              ) : stripId ? (
                <div className="p-2 bg-white rounded-xl shadow-xs">
                  <QRCodeSVG
                    value={shareTargetUrl}
                    size={160}
                    level="M"
                    includeMargin={false}
                    fgColor="#1F3A8A"
                  />
                </div>
              ) : uploadError ? (
                <div className="w-40 h-40 flex flex-col items-center justify-center text-xs text-rose-600 px-2">
                  <span className="text-2xl mb-1">⚠️</span>
                  <span>{uploadError}</span>
                </div>
              ) : (
                <div className="w-40 h-40 flex items-center justify-center text-xs text-slate-400">
                  Generating QR...
                </div>
              )}

              <p className="font-fredoka font-bold text-sm text-[#1F3A8A] mt-4 tracking-wide">
                Scan To Download Image
              </p>
              <span className="text-[11px] font-nunito text-slate-500 mt-0.5">
                Point your phone camera here to open your strip!
              </span>
            </div>

            {/* Share & Gallery links */}
            <div className="w-full space-y-2 mt-4">
              <Button
                variant="secondary"
                size="md"
                onClick={handleShare}
                disabled={isUploading || !stripId}
                className="w-full"
                iconLeft={<span className="text-lg"></span>}
              >
                {shareSuccess ? 'Link Copied!' : 'Share Photo Strip'}
              </Button>

              <button
                type="button"
                onClick={() => navigate('/gallery')}
                className="w-full py-1 text-center text-xs text-[#1F3A8A] hover:underline font-nunito font-bold cursor-pointer"
              >
                View Community Gallery
              </button>
            </div>
          </section>

        </div>
      </main>

      {/* Bottom Navigation matching Figma */}
      <BottomNav
        onContinue={handleDone}
        continueText="Done"
        continueIcon="✓"
      />
    </KioskCard>
  );
}
