import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import KioskCard from '../components/common/KioskCard';
import Header from '../components/common/Header';
import Button from '../components/common/Button';
import { getStrip } from '../services/stripService';

/**
 * SingleStripPage (/strip/:id)
 * Public view page where a mobile user lands after scanning the kiosk QR code.
 * Calls `getStrip(id)` from stripService.js.
 * Renders loading, empty/404, and loaded states with download capabilities.
 */
export default function SingleStripPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [strip, setStrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchStripData() {
      if (!id) {
        setError('Invalid strip ID.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const data = await getStrip(id);
        if (!isMounted) return;

        if (data) {
          setStrip(data);
        } else {
          setError('Photo strip not found or has expired.');
        }
      } catch (err) {
        console.error('Fetch error:', err);
        if (isMounted) setError('Failed to load photo strip. Please try again.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchStripData();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleDownload = async () => {
    if (!strip?.url) return;
    try {
      // Fetch as blob so cross-origin Supabase Storage URLs download directly instead of opening a tab
      const response = await fetch(strip.url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `snapframe-${strip.id}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(strip.url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <KioskCard maxWidth="max-w-2xl" className="min-h-[580px] justify-between py-6">
      <Header title="Your Photo Strip" showTimer={false} />

      <main className="my-auto flex flex-col items-center justify-center p-4">
        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-12 h-12 border-4 border-[#4F86F7] border-t-transparent rounded-full animate-spin mb-4" />
            <h2 className="font-fredoka text-lg text-[#1F3A8A]">Fetching your memories... ✨</h2>
          </div>
        )}

        {error && !loading && (
          <div className="text-center py-12 px-4 max-w-sm">
            <div className="text-4xl mb-3">🔍</div>
            <h2 className="font-fredoka font-bold text-xl text-[#1F3A8A] mb-2">
              Strip Not Found
            </h2>
            <p className="font-nunito text-sm text-slate-500 mb-6">{error}</p>
            <Button variant="pink" size="md" onClick={() => navigate('/')}>
              Take New Photos 📸
            </Button>
          </div>
        )}

        {strip && !loading && (
          <div className="flex flex-col items-center w-full max-w-sm animate-in fade-in duration-300">
            {/* Strip Display Card */}
            <div className="p-3 bg-white rounded-2xl border-3 border-[#1F3A8A] shadow-xl mb-6">
              <img
                src={strip.url}
                alt={strip.caption || 'Photo Strip'}
                className="w-full max-h-[500px] object-contain rounded-lg"
              />
            </div>

            {/* Strip Details */}
            <div className="text-center mb-6">
              <h1 className="font-fredoka font-bold text-xl text-[#1F3A8A]">
                {strip.caption || 'SnapFrame Memory'}
              </h1>
              <p className="font-nunito text-xs text-slate-500 mt-1">
                Created on {new Date(strip.createdAt).toLocaleDateString()} • Theme: {strip.theme}
              </p>
            </div>

            {/* Actions */}
            <div className="w-full space-y-3">
              <Button
                variant="pink"
                size="md"
                onClick={handleDownload}
                className="w-full"
                iconLeft={<span>📥</span>}
              >
                Save Photo Strip to Device
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/gallery')}
                className="w-full"
              >
                Browse Gallery 🖼️
              </Button>
            </div>
          </div>
        )}
      </main>

      <footer className="w-full text-center text-xs font-nunito text-slate-400 pt-4 border-t border-slate-200">
        SnapFrame Photobooth • Scan & Save
      </footer>
    </KioskCard>
  );
}
