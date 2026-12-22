/**
 * Safari-Safe Image Filter Processor
 * 
 * Many versions of WebKit / Safari do not support or intermittently fail
 * when applying `ctx.filter` on HTML5 Canvas.
 * This processor directly transforms canvas `ImageData` pixels using mathematical
 * color matrix and luminance algorithms, guaranteeing 100% cross-browser fidelity.
 */

export function applyImageFilterToCanvas(ctx, width, height, filterType) {
  if (!filterType || filterType === 'none') {
    return; // No-op for 'none'
  }

  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;
  const len = data.length;

  switch (filterType) {
    case 'bw': {
      // High-contrast Grayscale luminance
      for (let i = 0; i < len; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        // Standard Rec. 601 luma formula
        let gray = 0.299 * r + 0.587 * g + 0.114 * b;
        // Boost contrast slightly (+10%)
        gray = ((gray - 128) * 1.1) + 128;
        gray = Math.max(0, Math.min(255, gray));

        data[i] = gray;
        data[i + 1] = gray;
        data[i + 2] = gray;
      }
      break;
    }

    case 'vintage': {
      // Warm Sepia + Film Grain Tint
      for (let i = 0; i < len; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // Sepia matrix transformation
        const tr = (r * 0.393) + (g * 0.769) + (b * 0.189);
        const tg = (r * 0.349) + (g * 0.686) + (b * 0.168);
        const tb = (r * 0.272) + (g * 0.534) + (b * 0.131);

        data[i] = Math.min(255, tr * 1.05);
        data[i + 1] = Math.min(255, tg * 1.02);
        data[i + 2] = Math.min(255, tb * 0.95);
      }
      break;
    }

    case 'cool': {
      // Cool cyan/blue temperature shift
      for (let i = 0; i < len; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        // Shift warmth down, blues/cyans up
        data[i] = Math.max(0, r * 0.88);
        data[i + 1] = Math.min(255, g * 1.02);
        data[i + 2] = Math.min(255, b * 1.18);
      }
      break;
    }

    case 'warm': {
      // Golden Hour warm glow
      for (let i = 0; i < len; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        data[i] = Math.min(255, r * 1.14 + 10);
        data[i + 1] = Math.min(255, g * 1.05 + 5);
        data[i + 2] = Math.max(0, b * 0.88 - 5);
      }
      break;
    }

    default:
      break;
  }

  // Put filtered pixel data back onto canvas
  ctx.putImageData(imgData, 0, 0);
}
