import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import KioskCard from '../components/common/KioskCard';
import Header from '../components/common/Header';
import Button from '../components/common/Button';
import { listStrips } from '../services/stripService';

/**
 * GalleryPage (/gallery)
 * Community gallery displaying saved/uploaded photo strips.
 * Calls `listStrips()` from stripService.js.
 * Handles loading, empty, and populated states.
 */
export default function GalleryPage() {
  const navigate = useNavigate();
  const [strips, setStrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadGallery() {
      setLoading(true);
      setError(null);
      try {
        const data = await listStrips();
        if (isMounted) {
          setStrips(data || []);
        }
      } catch (err) {
        console.error('Gallery fetch error:', err);
        if (isMounted) {
          setError('Failed to load gallery strips.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadGallery();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <KioskCard maxWidth="max-w-5xl" className="min-h-[600px] justify-between py-6">
      <Header title="Community Gallery" showTimer={false} />

      <main className="my-auto py-4">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-12 h-12 border-4 border-[#4F86F7] border-t-transparent rounded-full animate-spin mb-4" />
            <h2 className="font-fredoka text-lg text-[#1F3A8A]">Loading gallery strips... 🖼️</h2>
          </div>
        )}

        {error && !loading && (
          <div className="text-center py-16">
            <p className="text-rose-600 font-nunito mb-4">{error}</p>
            <Button variant="secondary" size="sm" onClick={() => window.location.reload()}>
              Retry
            </Button>
          </div>
        )}

        {!loading && !error && strips.length === 0 && (
          <div className="text-center py-16 px-4 max-w-md mx-auto">
            <div className="text-5xl mb-3">📸</div>
            <h2 className="font-fredoka font-bold text-2xl text-[#1F3A8A] mb-2">
              No Photo Strips Yet!
            </h2>
            <p className="font-nunito text-sm text-slate-500 mb-6">
              Be the first to create and save a cute photo strip memory with SnapFrame!
            </p>
            <Button variant="pink" size="md" onClick={() => navigate('/')}>
              Start Photobooth 🌟
            </Button>
          </div>
        )}

        {!loading && !error && strips.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-6">
            {strips.map((s) => (
              <Link
                key={s.id}
                to={`/strip/${s.id}`}
                className="group bg-white rounded-2xl border-2 border-[#1F3A8A]/30 hover:border-[#1F3A8A] p-3 shadow-xs hover:shadow-lg transition-all transform hover:-translate-y-1 flex flex-col items-center"
              >
                <div className="w-full aspect-[1/2.5] overflow-hidden rounded-xl bg-slate-100 flex items-center justify-center mb-3">
                  <img
                    src={s.url}
                    alt={s.caption}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="w-full text-center">
                  <h3 className="font-fredoka font-bold text-sm text-[#1F3A8A] truncate">
                    {s.caption || 'Photo Strip'}
                  </h3>
                  <span className="text-[10px] font-nunito text-slate-400 capitalize">
                    {s.theme} • {new Date(s.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <footer className="w-full flex items-center justify-between pt-4 border-t border-slate-200">
        <Button variant="secondary" size="sm" onClick={() => navigate('/')}>
          « Back to Home
        </Button>
        <span className="text-xs font-nunito text-slate-400">
          {strips.length} photo strip{strips.length === 1 ? '' : 's'} displayed
        </span>
      </footer>
    </KioskCard>
  );
}
