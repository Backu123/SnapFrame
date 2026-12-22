import { THEMES } from '../config';

/**
 * stripComposer.js
 * 
 * Standalone high-resolution strip/card renderer.
 * Composes photos, frame theme colors, layout geometry (C, F, I, K),
 * date/branding stamps, and placed stickers into a pristine PNG Blob.
 */
export async function composeStripToBlob({ layoutId = '1', themeId = 'ohana', photos = [], stickers = [] }) {
  // Base preview dimensions
  const PREVIEW_SIZES = {
    '1': { w: 260, h: 760 },
    '2': { w: 440, h: 350 },
    '3': { w: 440, h: 340 },
    '4': { w: 300, h: 480 },
    C: { w: 260, h: 760 },
    F: { w: 440, h: 350 },
    I: { w: 440, h: 340 },
    K: { w: 300, h: 480 },
  };

  const baseSize = PREVIEW_SIZES[layoutId] || PREVIEW_SIZES['1'];
  const SCALE = 2; // 2x high-res export (fast encode & sharp print quality)
  const WIDTH = Math.round(baseSize.w * SCALE);
  const HEIGHT = Math.round(baseSize.h * SCALE);

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');

  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
  const isDark = theme.id === 'dream';

  // 1. Draw Frame Background
  ctx.fillStyle = theme.frameBg || '#FFFFFF';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Decorative frame border
  ctx.lineWidth = Math.round(5 * SCALE);
  ctx.strokeStyle = theme.frameBorder || '#1F3A8A';
  ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, WIDTH - ctx.lineWidth, HEIGHT - ctx.lineWidth);

  // Helper to load image
  const loadImg = (src) =>
    new Promise((resolve) => {
      if (!src) {
        resolve(null);
        return;
      }
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });

  // Today's formatted date
  const todayStr = new Date().toISOString().slice(0, 10).replace(/-/g, '.');

  // Compute layout slots in high-res scale
  let slots = [];
  let subtitle = '★ 4 POSE STRIP ★';
  let hasSideCard = false;
  let sideCardRect = null;
  let footerY = HEIGHT - Math.round(65 * SCALE);

  if (layoutId === '2' || layoutId === 'F') {
    subtitle = '★ 4 POSE GRID ★';
    footerY = HEIGHT - Math.round(36 * SCALE);
    slots = [
      { x: 18, y: 32, w: 196, h: 132 },
      { x: 226, y: 32, w: 196, h: 132 },
      { x: 18, y: 174, w: 196, h: 132 },
      { x: 226, y: 174, w: 196, h: 132 },
    ].map((s) => ({
      x: Math.round(s.x * SCALE),
      y: Math.round(s.y * SCALE),
      w: Math.round(s.w * SCALE),
      h: Math.round(s.h * SCALE),
    }));
  } else if (layoutId === '3' || layoutId === 'I') {
    subtitle = '★ 2 POSE SPLIT ★';
    hasSideCard = true;
    sideCardRect = {
      x: Math.round(226 * SCALE),
      y: Math.round(30 * SCALE),
      w: Math.round(196 * SCALE),
      h: Math.round(282 * SCALE),
    };
    slots = [
      { x: 18, y: 30, w: 196, h: 136 },
      { x: 18, y: 176, w: 196, h: 136 },
    ].map((s) => ({
      x: Math.round(s.x * SCALE),
      y: Math.round(s.y * SCALE),
      w: Math.round(s.w * SCALE),
      h: Math.round(s.h * SCALE),
    }));
  } else if (layoutId === '4' || layoutId === 'K') {
    subtitle = '★ 2 POSE DUO ★';
    footerY = HEIGHT - Math.round(58 * SCALE);
    slots = [
      { x: 20, y: 36, w: 260, h: 180 },
      { x: 20, y: 228, w: 260, h: 180 },
    ].map((s) => ({
      x: Math.round(s.x * SCALE),
      y: Math.round(s.y * SCALE),
      w: Math.round(s.w * SCALE),
      h: Math.round(s.h * SCALE),
    }));
  } else {
    // Layout C (default 4-strip)
    slots = [
      { x: 18, y: 48, w: 224, h: 138 },
      { x: 18, y: 198, w: 224, h: 138 },
      { x: 18, y: 348, w: 224, h: 138 },
      { x: 18, y: 498, w: 224, h: 138 },
    ].map((s) => ({
      x: Math.round(s.x * SCALE),
      y: Math.round(s.y * SCALE),
      w: Math.round(s.w * SCALE),
      h: Math.round(s.h * SCALE),
    }));
  }

  // 2. Draw Top Subtitle
  ctx.fillStyle = isDark ? '#FFFFFF' : '#1F3A8A';
  ctx.font = `bold ${Math.round(11 * SCALE)}px Fredoka, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(subtitle, WIDTH / 2, Math.round(22 * SCALE));

  // Preload all photos & image stickers in parallel instead of sequentially
  const [loadedPhotos, loadedStickerImages] = await Promise.all([
    Promise.all(slots.map((_, i) => loadImg(photos[i]))),
    Promise.all(
      stickers.map((stk) => (stk.type === 'image' && stk.src ? loadImg(stk.src) : Promise.resolve(null)))
    ),
  ]);

  // 3. Draw Photos
  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];

    // White base card
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(0,0,0,0.14)';
    ctx.shadowBlur = Math.round(6 * SCALE);
    ctx.shadowOffsetY = Math.round(2 * SCALE);
    ctx.fillRect(slot.x - Math.round(2 * SCALE), slot.y - Math.round(2 * SCALE), slot.w + Math.round(4 * SCALE), slot.h + Math.round(4 * SCALE));
    ctx.shadowColor = 'transparent';

    const img = loadedPhotos[i];
    if (img) {
      ctx.drawImage(img, slot.x, slot.y, slot.w, slot.h);
    } else {
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
    }
  }

  // 4. Special Side Message Card for Layout I
  if (hasSideCard && sideCardRect) {
    ctx.fillStyle = isDark ? '#252954' : '#F1F5F9';
    ctx.fillRect(sideCardRect.x, sideCardRect.y, sideCardRect.w, sideCardRect.h);

    ctx.lineWidth = Math.round(1.5 * SCALE);
    ctx.strokeStyle = theme.frameBorder || '#1F3A8A';
    ctx.strokeRect(sideCardRect.x, sideCardRect.y, sideCardRect.w, sideCardRect.h);

    ctx.fillStyle = isDark ? '#FFFFFF' : '#1F3A8A';
    ctx.font = `bold ${Math.round(24 * SCALE)}px Fredoka, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('SnapFrame', sideCardRect.x + sideCardRect.w / 2, sideCardRect.y + Math.round(75 * SCALE));

    ctx.font = `bold ${Math.round(12 * SCALE)}px Nunito, sans-serif`;
    ctx.fillText('Snap. Smile. Enjoy. 💕', sideCardRect.x + sideCardRect.w / 2, sideCardRect.y + Math.round(115 * SCALE));

    ctx.font = `${Math.round(10 * SCALE)}px Nunito, sans-serif`;
    ctx.fillText(`${todayStr} • ${theme.name}`, sideCardRect.x + sideCardRect.w / 2, sideCardRect.y + Math.round(145 * SCALE));
  }

  // 5. Bottom Branding (when not Layout I)
  if (!hasSideCard) {
    ctx.fillStyle = isDark ? '#FFFFFF' : '#1F3A8A';
    ctx.font = `bold ${Math.round(18 * SCALE)}px Fredoka, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('SnapFrame', WIDTH / 2, footerY + Math.round(15 * SCALE));

    ctx.font = `bold ${Math.round(10 * SCALE)}px Nunito, sans-serif`;
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.75)' : 'rgba(31,58,138,0.75)';
    ctx.fillText(`${todayStr} • ${theme.name}`, WIDTH / 2, footerY + Math.round(35 * SCALE));
  }

  // 6. Draw Placed Stickers (scaled proportionally)
  for (let i = 0; i < stickers.length; i++) {
    const stk = stickers[i];
    ctx.save();
    const sx = (stk.x || 0) * SCALE;
    const sy = (stk.y || 0) * SCALE;
    const sw = (stk.width || 60) * SCALE;
    const sh = (stk.height || 60) * SCALE;
    const rad = ((stk.rotation || 0) * Math.PI) / 180;

    ctx.translate(sx + sw / 2, sy + sh / 2);
    ctx.rotate(rad);

    if (stk.type === 'emoji') {
      ctx.font = `${Math.round(sw)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(stk.emoji || '🌸', 0, 0);
    } else if (stk.type === 'text') {
      ctx.font = `bold ${Math.round((stk.fontSize || 20) * SCALE)}px Fredoka, sans-serif`;
      ctx.fillStyle = stk.color || '#1F3A8A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(stk.text || '', 0, 0);
    } else if (stk.type === 'image' && stk.src) {
      const img = loadedStickerImages[i];
      if (img) {
        ctx.drawImage(img, -sw / 2, -sh / 2, sw, sh);
      }
    }

    ctx.restore();
  }

  // Generate compressed WebP (fast upload for QR) + PNG (local download) in parallel
  const toBlob = (type, quality) =>
    new Promise((resolve) => canvas.toBlob((b) => resolve(b), type, quality));

  const [pngBlob, webpBlob] = await Promise.all([
    toBlob('image/png'),
    toBlob('image/webp', 0.9),
  ]);

  const previewBlob = pngBlob || webpBlob;
  const uploadBlob = webpBlob || pngBlob;
  const url = URL.createObjectURL(previewBlob);

  return { blob: uploadBlob, pngBlob: previewBlob, url };
}
