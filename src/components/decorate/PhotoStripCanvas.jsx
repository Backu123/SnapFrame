import React, { useRef, useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Stage, Layer, Rect, Image as KonvaImage, Text as KonvaText, Group } from 'react-konva';
import KonvaStickerItem from './KonvaStickerItem';
import { THEMES } from '../../config';

/**
 * Helper to compute stage dimensions & photo placement for Layouts 1, 2, 3, 4
 */
function getLayoutConfig(layoutId) {
  switch (layoutId) {
    case '2':
    case 'F': // 6x4 2x2 Grid (landscape)
      return {
        width: 440,
        height: 350,
        slots: [
          { x: 18, y: 32, w: 196, h: 132 },
          { x: 226, y: 32, w: 196, h: 132 },
          { x: 18, y: 174, w: 196, h: 132 },
          { x: 226, y: 174, w: 196, h: 132 },
        ],
        footerY: 314,
        subtitle: '★ 4 POSE GRID ★',
      };
    case '3':
    case 'I': // 6x4 2 Pose Split (landscape)
      return {
        width: 440,
        height: 340,
        slots: [
          { x: 18, y: 30, w: 196, h: 136 },
          { x: 18, y: 176, w: 196, h: 136 },
        ],
        hasSideCard: true,
        sideCard: { x: 226, y: 30, w: 196, h: 282 },
        footerY: 316,
        subtitle: '★ 2 POSE SPLIT ★',
      };
    case '4':
    case 'K': // 6x4 2 Pose Portrait Duo
      return {
        width: 300,
        height: 480,
        slots: [
          { x: 20, y: 36, w: 260, h: 180 },
          { x: 20, y: 228, w: 260, h: 180 },
        ],
        footerY: 420,
        subtitle: '★ 2 POSE DUO ★',
      };
    case '1':
    case 'C':
    default: // 6x2 Strip 4 Pose (classic tall strip)
      return {
        width: 260,
        height: 760,
        slots: [
          { x: 18, y: 48, w: 224, h: 138 },
          { x: 18, y: 198, w: 224, h: 138 },
          { x: 18, y: 348, w: 224, h: 138 },
          { x: 18, y: 498, w: 224, h: 138 },
        ],
        footerY: 695,
        subtitle: '★ 4 POSE STRIP ★',
      };
  }
}

/**
 * PhotoStripCanvas
 * Composes the selected layout (C, F, I, K) using react-konva.
 */
const PhotoStripCanvas = forwardRef(function PhotoStripCanvas(
  {
    layoutId = '1',
    themeId = 'ohana',
    photos = [],
    stickers = [],
    selectedStickerId,
    onSelectSticker,
    onUpdateSticker,
  },
  ref
) {
  const stageRef = useRef(null);
  const layoutConfig = getLayoutConfig(layoutId);

  // Preload captured photos into HTMLImage elements for Konva
  const [loadedPhotos, setLoadedPhotos] = useState([]);

  useEffect(() => {
    const loaded = Array(photos.length).fill(null);
    let active = true;

    photos.forEach((photoUrl, index) => {
      if (photoUrl) {
        const img = new window.Image();
        img.src = photoUrl;
        img.onload = () => {
          if (active) {
            loaded[index] = img;
            setLoadedPhotos([...loaded]);
          }
        };
      }
    });

    return () => {
      active = false;
    };
  }, [photos]);

  // Expose export method to parent component via ref
  useImperativeHandle(ref, () => ({
    exportImageBlob: () => {
      return new Promise((resolve) => {
        if (!stageRef.current) {
          resolve(null);
          return;
        }
        onSelectSticker(null);

        setTimeout(() => {
          const dataUrl = stageRef.current.toDataURL({ pixelRatio: 2.5 });
          fetch(dataUrl)
            .then((res) => res.blob())
            .then((blob) => resolve({ blob, dataUrl }));
        }, 50);
      });
    },
    getDataUrl: () => {
      if (!stageRef.current) return null;
      return stageRef.current.toDataURL({ pixelRatio: 2.5 });
    },
  }));

  // Theme styling configurations
  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
  const isDarkTheme = theme.id === 'dream';

  const frameBg = theme.frameBg || '#FFFFFF';
  const frameBorder = theme.frameBorder || '#1F3A8A';
  const textColor = isDarkTheme ? '#FFFFFF' : '#1F3A8A';

  const handleStageClick = (e) => {
    if (e.target === e.target.getStage() || e.target.name() === 'background') {
      onSelectSticker(null);
    }
  };

  const todayStr = new Date().toISOString().slice(0, 10).replace(/-/g, '.');

  return (
    <div className="flex items-center justify-center p-2 overflow-auto max-h-[620px]">
      <div
        className="rounded-2xl shadow-2xl overflow-hidden border-3 transition-all"
        style={{ borderColor: frameBorder }}
      >
        <Stage
          ref={stageRef}
          width={layoutConfig.width}
          height={layoutConfig.height}
          onClick={handleStageClick}
          onTap={handleStageClick}
        >
          <Layer>
            {/* Background frame */}
            <Rect
              name="background"
              x={0}
              y={0}
              width={layoutConfig.width}
              height={layoutConfig.height}
              fill={frameBg}
            />

            {/* Top subtitle */}
            <KonvaText
              text={layoutConfig.subtitle}
              x={0}
              y={12}
              width={layoutConfig.width}
              align="center"
              fontSize={11}
              fontFamily="Fredoka, sans-serif"
              fontStyle="bold"
              fill={textColor}
              opacity={0.7}
            />

            {/* Photo Slots */}
            {layoutConfig.slots.map((slot, idx) => {
              const img = loadedPhotos[idx];

              return (
                <Group key={idx}>
                  {/* Photo frame card base with drop shadow */}
                  <Rect
                    x={slot.x - 2}
                    y={slot.y - 2}
                    width={slot.w + 4}
                    height={slot.h + 4}
                    fill="#FFFFFF"
                    cornerRadius={6}
                    shadowColor="rgba(0,0,0,0.12)"
                    shadowBlur={4}
                    shadowOffsetY={2}
                  />

                  {img ? (
                    <KonvaImage
                      image={img}
                      x={slot.x}
                      y={slot.y}
                      width={slot.w}
                      height={slot.h}
                      cornerRadius={5}
                    />
                  ) : (
                    <Rect
                      x={slot.x}
                      y={slot.y}
                      width={slot.w}
                      height={slot.h}
                      fill="#E2E8F0"
                      cornerRadius={5}
                    />
                  )}
                </Group>
              );
            })}

            {/* Special Side Message Card for Layout I */}
            {layoutConfig.hasSideCard && layoutConfig.sideCard && (
              <Group>
                <Rect
                  x={layoutConfig.sideCard.x}
                  y={layoutConfig.sideCard.y}
                  width={layoutConfig.sideCard.w}
                  height={layoutConfig.sideCard.h}
                  fill={isDarkTheme ? '#252954' : '#F1F5F9'}
                  cornerRadius={8}
                  stroke={frameBorder}
                  strokeWidth={1.5}
                />
                <KonvaText
                  text="SnapFrame"
                  x={layoutConfig.sideCard.x}
                  y={layoutConfig.sideCard.y + 70}
                  width={layoutConfig.sideCard.w}
                  align="center"
                  fontSize={26}
                  fontFamily="Fredoka, sans-serif"
                  fontStyle="bold"
                  fill={textColor}
                />
                <KonvaText
                  text="Snap. Smile. Enjoy. 💕"
                  x={layoutConfig.sideCard.x}
                  y={layoutConfig.sideCard.y + 115}
                  width={layoutConfig.sideCard.w}
                  align="center"
                  fontSize={12}
                  fontFamily="Nunito, sans-serif"
                  fontStyle="bold"
                  fill={textColor}
                  opacity={0.8}
                />
                <KonvaText
                  text={`${todayStr} • ${theme.name}`}
                  x={layoutConfig.sideCard.x}
                  y={layoutConfig.sideCard.y + 145}
                  width={layoutConfig.sideCard.w}
                  align="center"
                  fontSize={10}
                  fontFamily="Nunito, sans-serif"
                  fill={textColor}
                  opacity={0.65}
                />
              </Group>
            )}

            {/* Bottom branding footer */}
            {!layoutConfig.hasSideCard && (
              <Group y={layoutConfig.footerY}>
                <KonvaText
                  text="SnapFrame"
                  x={0}
                  y={0}
                  width={layoutConfig.width}
                  align="center"
                  fontSize={18}
                  fontFamily="Fredoka, sans-serif"
                  fontStyle="bold"
                  fill={textColor}
                />
                <KonvaText
                  text={`${todayStr} • ${theme.name}`}
                  x={0}
                  y={22}
                  width={layoutConfig.width}
                  align="center"
                  fontSize={10}
                  fontFamily="Nunito, sans-serif"
                  fontStyle="bold"
                  fill={textColor}
                  opacity={0.65}
                />
              </Group>
            )}

            {/* Placed Stickers Layer */}
            {stickers.map((stk) => (
              <KonvaStickerItem
                key={stk.id}
                sticker={stk}
                isSelected={stk.id === selectedStickerId}
                onSelect={() => onSelectSticker(stk.id)}
                onChange={(newAttrs) => onUpdateSticker(stk.id, newAttrs)}
              />
            ))}
          </Layer>
        </Stage>
      </div>
    </div>
  );
});

export default PhotoStripCanvas;
