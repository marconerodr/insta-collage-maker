import JSZip from 'jszip';
import { getLayoutById } from '../layouts';
import { AspectRatio, CollageScreen, ExportFormat, ExportScale } from '../types';
import { computeCellRects, computeImagePlacement, getExportDimensions } from './geometry';

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Falha ao carregar imagem para exportação'));
    img.src = src;
  });
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  if (radius <= 0) {
    ctx.rect(x, y, w, h);
    return;
  }
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export async function renderScreenToBlob(
  screen: CollageScreen,
  aspectRatio: AspectRatio,
  format: ExportFormat,
  scale: ExportScale
): Promise<Blob> {
  const { width, height } = getExportDimensions(aspectRatio, scale);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Contexto Canvas 2D indisponível');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Background
  ctx.fillStyle = screen.style.backgroundColor || '#ffffff';
  ctx.fillRect(0, 0, width, height);

  const layout = getLayoutById(screen.layoutId);
  const rects = computeCellRects(
    layout.cells,
    width,
    height,
    screen.style.gap,
    screen.style.padding
  );

  const radiusPx = Math.max(0, screen.style.radius * (width / 1080));

  for (let i = 0; i < rects.length; i++) {
    const rect = rects[i];
    const slot = screen.slots[i];
    if (!slot) continue;

    const img = await loadHtmlImage(slot.src);
    const placement = computeImagePlacement(slot, rect.w, rect.h);

    ctx.save();
    traceRoundedRect(ctx, rect.x, rect.y, rect.w, rect.h, radiusPx);
    ctx.clip();

    ctx.drawImage(
      img,
      rect.x + placement.x,
      rect.y + placement.y,
      placement.w,
      placement.h
    );

    ctx.restore();
  }

  return new Promise((resolve, reject) => {
    const quality = format === 'image/jpeg' ? 0.95 : undefined;
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Falha ao gerar arquivo da imagem'));
      },
      format,
      quality
    );
  });
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportSingleScreen(
  screen: CollageScreen,
  index: number,
  projectTitle: string,
  aspectRatio: AspectRatio,
  format: ExportFormat,
  scale: ExportScale
) {
  const blob = await renderScreenToBlob(screen, aspectRatio, format, scale);
  const ext = format === 'image/png' ? 'png' : 'jpg';
  const safeTitle = sanitizeFilename(projectTitle || 'colagem');
  const num = String(index + 1).padStart(2, '0');
  triggerDownload(blob, `${safeTitle}-tela-${num}.${ext}`);
}

export async function exportAllScreensZip(
  screens: CollageScreen[],
  projectTitle: string,
  aspectRatio: AspectRatio,
  format: ExportFormat,
  scale: ExportScale,
  onProgress?: (current: number, total: number) => void
) {
  const zip = new JSZip();
  const ext = format === 'image/png' ? 'png' : 'jpg';
  const safeTitle = sanitizeFilename(projectTitle || 'colagem');

  for (let i = 0; i < screens.length; i++) {
    onProgress?.(i + 1, screens.length);
    const blob = await renderScreenToBlob(screens[i], aspectRatio, format, scale);
    const num = String(i + 1).padStart(2, '0');
    zip.file(`${safeTitle}-tela-${num}.${ext}`, blob);
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  triggerDownload(zipBlob, `${safeTitle}-${aspectRatio.replace(':', 'x')}.zip`);
}

function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'colagem';
}
