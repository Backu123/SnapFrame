import React, { useRef, useEffect, useState } from 'react';
import { Image as KonvaImage, Text as KonvaText, Transformer, Group } from 'react-konva';

/**
 * KonvaStickerItem
 * Renders an individual sticker on the react-konva canvas.
 * Supports:
 * - Dragging
 * - Resizing via Konva Transformer
 * - Rotating via Konva Transformer
 * - Selection, Bring-to-front, and Delete
 */
export default function KonvaStickerItem({
  sticker,
  isSelected,
  onSelect,
  onChange,
}) {
  const shapeRef = useRef(null);
  const trRef = useRef(null);
  const [imageObj, setImageObj] = useState(null);

  // Load image object if sticker is an SVG or PNG
  useEffect(() => {
    if (sticker.type === 'image' && sticker.src) {
      const img = new window.Image();
      img.crossOrigin = 'Anonymous';
      img.src = sticker.src;
      img.onload = () => setImageObj(img);
    }
  }, [sticker.type, sticker.src]);

  // Attach Konva Transformer when sticker is selected
  useEffect(() => {
    if (isSelected && trRef.current && shapeRef.current) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer().batchDraw();
    }
  }, [isSelected]);

  const handleDragEnd = (e) => {
    onChange({
      x: e.target.x(),
      y: e.target.y(),
    });
  };

  const handleTransformEnd = () => {
    const node = shapeRef.current;
    if (!node) return;

    const scaleX = node.scaleX();
    const scaleY = node.scaleY();

    // Reset scale to 1 and update width/height directly to prevent distortion
    node.scaleX(1);
    node.scaleY(1);

    onChange({
      x: node.x(),
      y: node.y(),
      width: Math.max(20, node.width() * scaleX),
      height: Math.max(20, node.height() * scaleY),
      rotation: node.rotation(),
    });
  };

  return (
    <Group>
      {sticker.type === 'image' && imageObj ? (
        <KonvaImage
          ref={shapeRef}
          image={imageObj}
          x={sticker.x}
          y={sticker.y}
          width={sticker.width || 70}
          height={sticker.height || 70}
          rotation={sticker.rotation || 0}
          draggable
          onClick={onSelect}
          onTap={onSelect}
          onDragEnd={handleDragEnd}
          onTransformEnd={handleTransformEnd}
        />
      ) : sticker.type === 'text' ? (
        <KonvaText
          ref={shapeRef}
          text={sticker.text || ''}
          x={sticker.x}
          y={sticker.y}
          fontSize={sticker.fontSize || 22}
          fontFamily="Fredoka, sans-serif"
          fontStyle="bold"
          fill={sticker.color || '#1F3A8A'}
          rotation={sticker.rotation || 0}
          draggable
          onClick={onSelect}
          onTap={onSelect}
          onDragEnd={handleDragEnd}
          onTransformEnd={handleTransformEnd}
          padding={4}
        />
      ) : (
        /* Emoji sticker rendered as text */
        <KonvaText
          ref={shapeRef}
          text={sticker.emoji || '🌸'}
          x={sticker.x}
          y={sticker.y}
          fontSize={sticker.width || 48}
          rotation={sticker.rotation || 0}
          draggable
          onClick={onSelect}
          onTap={onSelect}
          onDragEnd={handleDragEnd}
          onTransformEnd={handleTransformEnd}
        />
      )}

      {/* Transformer for resizing and rotating */}
      {isSelected && (
        <Transformer
          ref={trRef}
          rotateEnabled={true}
          keepRatio={sticker.type !== 'text'}
          enabledAnchors={[
            'top-left',
            'top-right',
            'bottom-left',
            'bottom-right',
          ]}
          boundBoxFunc={(oldBox, newBox) => {
            // Limit minimum size
            if (Math.abs(newBox.width) < 20 || Math.abs(newBox.height) < 20) {
              return oldBox;
            }
            return newBox;
          }}
        />
      )}
    </Group>
  );
}
