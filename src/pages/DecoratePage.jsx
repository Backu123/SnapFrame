import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import KioskCard from '../components/common/KioskCard';
import Header from '../components/common/Header';
import BottomNav from '../components/common/BottomNav';
import Button from '../components/common/Button';
import PhotoStripCanvas from '../components/decorate/PhotoStripCanvas';
import { THEMES, INITIAL_STICKERS } from '../config';
import { useBoothStore } from '../store/useBoothStore';

/**
 * DecoratePage (Screen 4: /design)
 * Custom kiosk decorator matching Figma aesthetic:
 * - Left panel: Tabs [Frames, Stickers, Text]
 * - Center: Vertical 4-photo strip on react-konva canvas
 * - Right panel / drawer: Sticker palette (emoji + folder-based stickers.json manifest)
 * - Draggable, resizable, rotatable stickers with delete and bring-to-front
 */
export default function DecoratePage() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);

  // Zustand Store
  const layout = useBoothStore((s) => s.layout);
  const theme = useBoothStore((s) => s.theme);
  const setTheme = useBoothStore((s) => s.setTheme);
  const photos = useBoothStore((s) => s.photos);
  const stickers = useBoothStore((s) => s.stickers);
  const addSticker = useBoothStore((s) => s.addSticker);
  const updateSticker = useBoothStore((s) => s.updateSticker);
  const removeSticker = useBoothStore((s) => s.removeSticker);
  const bringStickerToFront = useBoothStore((s) => s.bringStickerToFront);

  // Active UI states
  const [activeTab, setActiveTab] = useState('stickers'); // 'frames' | 'stickers' | 'text'
  const [selectedStickerId, setSelectedStickerId] = useState(null);
  const [manifestCategories, setManifestCategories] = useState([]);
  const [stickerFilter, setStickerFilter] = useState('all');

  // Text sticker creator state
  const [customText, setCustomText] = useState('');
  const [textColor, setTextColor] = useState('#1F3A8A');

  // Load stickers from public/stickers.json manifest
  useEffect(() => {
    fetch('/stickers.json')
      .then((res) => {
        if (!res.ok) throw new Error('No stickers.json found');
        return res.json();
      })
      .then((data) => {
        if (data.categories) {
          setManifestCategories(data.categories);
        }
      })
      .catch((err) => {
        console.info('Using built-in sticker set:', err.message);
      });
  }, []);

  // Add an emoji or phrase sticker
  const handleAddEmojiSticker = (item) => {
    if (item.emoji) {
      addSticker({
        type: 'emoji',
        emoji: item.emoji,
        width: 44,
        height: 44,
      });
    } else if (item.text) {
      addSticker({
        type: 'text',
        text: item.text,
        fontSize: 20,
        color: '#1F3A8A',
        width: 120,
        height: 35,
      });
    }
  };

  // Add an image (SVG/PNG) sticker from manifest
  const handleAddImageSticker = (stk) => {
    addSticker({
      type: 'image',
      src: stk.src,
      name: stk.name,
      width: 65,
      height: 65,
    });
  };

  // Add custom text sticker
  const handleAddCustomText = (e) => {
    e.preventDefault();
    if (!customText.trim()) return;

    addSticker({
      type: 'text',
      text: customText.trim(),
      fontSize: 22,
      color: textColor,
      width: Math.max(100, customText.length * 15),
      height: 40,
    });
    setCustomText('');
  };

  // Prepare combined sticker list for palette
  const allImageStickers = manifestCategories.flatMap((cat) =>
    cat.stickers.map((s) => ({ ...s, category: cat.id }))
  );

  const filteredImageStickers =
    stickerFilter === 'all'
      ? allImageStickers
      : allImageStickers.filter((s) => s.category === stickerFilter);

  const filteredEmojiStickers =
    stickerFilter === 'all'
      ? INITIAL_STICKERS
      : INITIAL_STICKERS.filter((s) => s.category === stickerFilter);

  // Navigate to Download page
  const handleContinue = async () => {
    navigate('/download');
  };

  return (
    <KioskCard maxWidth="max-w-6xl" className="min-h-[660px] justify-between">
      {/* Header */}
      <Header title="Decorate Your Strip" />

      {/* Main 3-column Decorate Workspace */}
      <main className="my-auto py-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
          
          {/* LEFT COLUMN: Controls & Tabs */}
          <section className="lg:col-span-4 flex flex-col">
            <div className="bg-white rounded-2xl border-3 border-[#1F3A8A] p-4 shadow-sm flex flex-col h-full">
              
              {/* Tab Navigation */}
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-xl mb-4 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setActiveTab('stickers')}
                  className={`py-1.5 text-xs sm:text-sm font-fredoka font-bold rounded-lg transition-all cursor-pointer ${
                    activeTab === 'stickers'
                      ? 'bg-[#1F3A8A] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#1F3A8A]'
                  }`}
                >
                  Stickers
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('frames')}
                  className={`py-1.5 text-xs sm:text-sm font-fredoka font-bold rounded-lg transition-all cursor-pointer ${
                    activeTab === 'frames'
                      ? 'bg-[#1F3A8A] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#1F3A8A]'
                  }`}
                >
                  Frames
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('text')}
                  className={`py-1.5 text-xs sm:text-sm font-fredoka font-bold rounded-lg transition-all cursor-pointer ${
                    activeTab === 'text'
                      ? 'bg-[#1F3A8A] text-white shadow-xs'
                      : 'text-slate-600 hover:text-[#1F3A8A]'
                  }`}
                >
                  Custom Text
                </button>
              </div>

              {/* TAB 1: STICKERS CONTROLS */}
              {activeTab === 'stickers' && (
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-fredoka font-bold text-[#1F3A8A] text-sm mb-2">
                      Categories
                    </h3>
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {['all', 'characters', 'flowers', 'cute', 'phrases'].map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setStickerFilter(cat)}
                          className={`px-3 py-1 rounded-full text-xs font-nunito font-bold capitalize transition-colors cursor-pointer ${
                            stickerFilter === cat
                              ? 'bg-[#4F86F7] text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    <div className="text-xs text-slate-500 font-nunito space-y-1.5 bg-sky-50/70 p-3 rounded-xl border border-sky-100">
                      <p className="font-bold text-[#1F3A8A]">💡 Decorator Tips:</p>
                      <p>• Tap any sticker on the right to place it.</p>
                      <p>• Drag to position, pull corners to resize or rotate.</p>
                      <p>• Click a placed sticker to delete or move front.</p>
                    </div>
                  </div>

                  {/* Selected Sticker Action Bar */}
                  {selectedStickerId && (
                    <div className="mt-4 pt-3 border-t border-slate-200 flex flex-col gap-2">
                      <span className="text-xs font-bold text-[#1F3A8A] font-fredoka">
                        Active Sticker Actions:
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => bringStickerToFront(selectedStickerId)}
                          className="flex-1 py-1.5 px-2 bg-blue-100 hover:bg-blue-200 text-blue-900 rounded-lg text-xs font-bold cursor-pointer transition-colors"
                        >
                          🔝 Bring to Front
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            removeSticker(selectedStickerId);
                            setSelectedStickerId(null);
                          }}
                          className="flex-1 py-1.5 px-2 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-lg text-xs font-bold cursor-pointer transition-colors"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: THEME FRAMES */}
              {activeTab === 'frames' && (
                <div className="flex-1 flex flex-col gap-3">
                  <h3 className="font-fredoka font-bold text-[#1F3A8A] text-sm">
                    Switch Frame Theme
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {THEMES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTheme(t.id)}
                        className={`p-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                          theme === t.id
                            ? 'border-[#1F3A8A] bg-blue-50 shadow-xs'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="text-lg">{t.emoji}</div>
                        <div className="font-fredoka font-bold text-xs text-[#1F3A8A] mt-1">{t.name}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: CUSTOM TEXT */}
              {activeTab === 'text' && (
                <form onSubmit={handleAddCustomText} className="flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-fredoka font-bold text-[#1F3A8A] text-sm mb-2">
                      Add Custom Caption
                    </h3>
                    <input
                      type="text"
                      maxLength={24}
                      value={customText}
                      onChange={(e) => setCustomText(e.target.value)}
                      placeholder="e.g. Cutest date! 💕"
                      className="w-full px-3 py-2 border-2 border-slate-300 rounded-xl font-fredoka text-sm mb-3 focus:outline-none focus:border-[#4F86F7]"
                    />

                    {/* Color picker */}
                    <span className="text-xs font-bold text-slate-600 block mb-1">Pick Color:</span>
                    <div className="flex gap-2 mb-4">
                      {['#1F3A8A', '#FF6584', '#10B981', '#7C3AED', '#000000', '#F59E0B'].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setTextColor(c)}
                          style={{ backgroundColor: c }}
                          className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                            textColor === c ? 'scale-115 border-white ring-2 ring-[#1F3A8A]' : 'border-transparent'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <Button
                    variant="pink"
                    size="sm"
                    onClick={handleAddCustomText}
                    disabled={!customText.trim()}
                    className="w-full"
                  >
                    Add to Strip ✨
                  </Button>
                </form>
              )}

            </div>
          </section>

          {/* CENTER COLUMN: Vertical Photo Strip Canvas */}
          <section className="lg:col-span-5 flex flex-col items-center justify-center">
            <PhotoStripCanvas
              ref={canvasRef}
              layoutId={layout}
              themeId={theme}
              photos={photos}
              stickers={stickers}
              selectedStickerId={selectedStickerId}
              onSelectSticker={(id) => setSelectedStickerId(id)}
              onUpdateSticker={(id, attrs) => updateSticker(id, attrs)}
            />
          </section>

          {/* RIGHT COLUMN: Sticker Palette */}
          <section className="lg:col-span-3 flex flex-col">
            <div className="bg-white rounded-2xl border-3 border-[#1F3A8A] p-4 shadow-sm flex flex-col h-full max-h-[560px]">
              <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200">
                <h3 className="font-fredoka font-bold text-[#1F3A8A] text-base">
                  Sticker Palette
                </h3>
                <span className="text-xs text-slate-400 font-nunito">Tap to add</span>
              </div>

              {/* Scrollable Palette grid */}
              <div className="grid grid-cols-3 gap-2.5 overflow-y-auto pr-1 flex-1">
                {/* SVG/PNG Manifest Stickers */}
                {filteredImageStickers.map((stk) => (
                  <button
                    key={stk.id}
                    type="button"
                    onClick={() => handleAddImageSticker(stk)}
                    className="aspect-square p-2 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-blue-300 rounded-xl flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer shadow-2xs"
                    title={stk.name}
                  >
                    <img src={stk.src} alt={stk.name} className="w-9 h-9 object-contain pointer-events-none" />
                  </button>
                ))}

                {/* Emoji / phrase stickers */}
                {filteredEmojiStickers.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleAddEmojiSticker(item)}
                    className="aspect-square p-1 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-blue-300 rounded-xl flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer shadow-2xs"
                    title={item.name}
                  >
                    {item.emoji ? (
                      <span className="text-2xl select-none">{item.emoji}</span>
                    ) : (
                      <span className="text-[10px] font-fredoka font-bold text-[#1F3A8A] leading-tight text-center">
                        {item.text}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {stickers.length > 0 && (
                <div className="mt-3 pt-2 border-t border-slate-200 text-center">
                  <span className="text-xs text-slate-500 font-nunito">
                    {stickers.length} sticker{stickers.length === 1 ? '' : 's'} on strip
                  </span>
                </div>
              )}
            </div>
          </section>

        </div>
      </main>

      {/* Bottom Navigation */}
      <BottomNav
        onBack={() => navigate('/booth')}
        onContinue={handleContinue}
        continueText="Continue to Download"
      />
    </KioskCard>
  );
}
