import { AspectRatio, NormalizedRect, PhotoSlot } from '../types';

export interface PixelRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ImageDrawPlacement {
  x: number;
  y: number;
  w: number;
  h: number;
  maxSlackX: number;
  maxSlackY: number;
}

export function getExportDimensions(aspectRatio: AspectRatio, scale: 1 | 2 = 2) {
  const baseW = 1080 * scale;
  const baseH = (aspectRatio === '4:5' ? 1350 : 1920) * scale;
  return { width: baseW, height: baseH };
}

/**
 * Computes exact pixel rectangles for normalized layout cells,
 * handling outer padding and internal gap uniformly for both preview and export.
 */
export function computeCellRects(
  cells: NormalizedRect[],
  canvasW: number,
  canvasH: number,
  gapBasePx: number,
  paddingBasePx: number
): PixelRect[] {
  const unitScale = canvasW / 1080;
  const gap = Math.max(0, gapBasePx * unitScale);
  const padding = Math.max(0, paddingBasePx * unitScale);

  const innerX = padding;
  const innerY = padding;
  const innerW = Math.max(1, canvasW - padding * 2);
  const innerH = Math.max(1, canvasH - padding * 2);

  const eps = 0.002;

  return cells.map((cell) => {
    const isLeftEdge = cell.x <= eps;
    const isRightEdge = cell.x + cell.w >= 1 - eps;
    const isTopEdge = cell.y <= eps;
    const isBottomEdge = cell.y + cell.h >= 1 - eps;

    const left = innerX + cell.x * innerW + (isLeftEdge ? 0 : gap / 2);
    const right = innerX + (cell.x + cell.w) * innerW - (isRightEdge ? 0 : gap / 2);
    const top = innerY + cell.y * innerH + (isTopEdge ? 0 : gap / 2);
    const bottom = innerY + (cell.y + cell.h) * innerH - (isBottomEdge ? 0 : gap / 2);

    return {
      x: left,
      y: top,
      w: Math.max(1, right - left),
      h: Math.max(1, bottom - top),
    };
  });
}

/**
 * Computes cover-fit + pan/zoom placement of an image inside a cell rectangle.
 */
export function computeImagePlacement(
  slot: PhotoSlot,
  cellW: number,
  cellH: number
): ImageDrawPlacement {
  const baseScale = Math.max(cellW / slot.naturalWidth, cellH / slot.naturalHeight);
  const zoom = Math.max(1, slot.zoom);
  const totalScale = baseScale * zoom;

  const drawW = slot.naturalWidth * totalScale;
  const drawH = slot.naturalHeight * totalScale;

  const maxSlackX = Math.max(0, (drawW - cellW) / 2);
  const maxSlackY = Math.max(0, (drawH - cellH) / 2);

  const clampedPanX = Math.max(-1, Math.min(1, slot.panX));
  const clampedPanY = Math.max(-1, Math.min(1, slot.panY));

  const x = (cellW - drawW) / 2 + clampedPanX * maxSlackX;
  const y = (cellH - drawH) / 2 + clampedPanY * maxSlackY;

  return { x, y, w: drawW, h: drawH, maxSlackX, maxSlackY };
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}
