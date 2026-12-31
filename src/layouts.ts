import { CollageLayout } from './types';

export const COLLAGE_LAYOUTS: CollageLayout[] = [
  // ===== 1 FOTO =====
  {
    id: '1-full',
    name: 'Tela Cheia',
    photoCount: 1,
    cells: [{ x: 0, y: 0, w: 1, h: 1 }],
  },

  // ===== 2 FOTOS =====
  {
    id: '2-split-v',
    name: '2 Horizontais',
    photoCount: 2,
    cells: [
      { x: 0, y: 0, w: 1, h: 0.5 },
      { x: 0, y: 0.5, w: 1, h: 0.5 },
    ],
  },
  {
    id: '2-split-h',
    name: '2 Verticais',
    photoCount: 2,
    cells: [
      { x: 0, y: 0, w: 0.5, h: 1 },
      { x: 0.5, y: 0, w: 0.5, h: 1 },
    ],
  },
  {
    id: '2-top-hero',
    name: 'Destaque Superior',
    photoCount: 2,
    cells: [
      { x: 0, y: 0, w: 1, h: 0.66 },
      { x: 0, y: 0.66, w: 1, h: 0.34 },
    ],
  },
  {
    id: '2-bottom-hero',
    name: 'Destaque Inferior',
    photoCount: 2,
    cells: [
      { x: 0, y: 0, w: 1, h: 0.34 },
      { x: 0, y: 0.34, w: 1, h: 0.66 },
    ],
  },
  {
    id: '2-left-hero',
    name: 'Esquerda Maior',
    photoCount: 2,
    cells: [
      { x: 0, y: 0, w: 0.65, h: 1 },
      { x: 0.65, y: 0, w: 0.35, h: 1 },
    ],
  },

  // ===== 3 FOTOS =====
  {
    id: '3-rows',
    name: '3 Faixas Horizontais',
    photoCount: 3,
    cells: [
      { x: 0, y: 0, w: 1, h: 1 / 3 },
      { x: 0, y: 1 / 3, w: 1, h: 1 / 3 },
      { x: 0, y: 2 / 3, w: 1, h: 1 / 3 },
    ],
  },
  {
    id: '3-cols',
    name: '3 Colunas',
    photoCount: 3,
    cells: [
      { x: 0, y: 0, w: 1 / 3, h: 1 },
      { x: 1 / 3, y: 0, w: 1 / 3, h: 1 },
      { x: 2 / 3, y: 0, w: 1 / 3, h: 1 },
    ],
  },
  {
    id: '3-top-1-bottom-2',
    name: '1 Topo + 2 Base',
    photoCount: 3,
    cells: [
      { x: 0, y: 0, w: 1, h: 0.55 },
      { x: 0, y: 0.55, w: 0.5, h: 0.45 },
      { x: 0.5, y: 0.55, w: 0.5, h: 0.45 },
    ],
  },
  {
    id: '3-top-2-bottom-1',
    name: '2 Topo + 1 Base',
    photoCount: 3,
    cells: [
      { x: 0, y: 0, w: 0.5, h: 0.45 },
      { x: 0.5, y: 0, w: 0.5, h: 0.45 },
      { x: 0, y: 0.45, w: 1, h: 0.55 },
    ],
  },
  {
    id: '3-left-1-right-2',
    name: '1 Esquerda + 2 Direita',
    photoCount: 3,
    cells: [
      { x: 0, y: 0, w: 0.55, h: 1 },
      { x: 0.55, y: 0, w: 0.45, h: 0.5 },
      { x: 0.55, y: 0.5, w: 0.45, h: 0.5 },
    ],
  },
  {
    id: '3-left-2-right-1',
    name: '2 Esquerda + 1 Direita',
    photoCount: 3,
    cells: [
      { x: 0, y: 0, w: 0.45, h: 0.5 },
      { x: 0, y: 0.5, w: 0.45, h: 0.5 },
      { x: 0.45, y: 0, w: 0.55, h: 1 },
    ],
  },

  // ===== 4 FOTOS =====
  {
    id: '4-grid',
    name: 'Grade 2×2',
    photoCount: 4,
    cells: [
      { x: 0, y: 0, w: 0.5, h: 0.5 },
      { x: 0.5, y: 0, w: 0.5, h: 0.5 },
      { x: 0, y: 0.5, w: 0.5, h: 0.5 },
      { x: 0.5, y: 0.5, w: 0.5, h: 0.5 },
    ],
  },
  {
    id: '4-rows',
    name: '4 Faixas',
    photoCount: 4,
    cells: [
      { x: 0, y: 0, w: 1, h: 0.25 },
      { x: 0, y: 0.25, w: 1, h: 0.25 },
      { x: 0, y: 0.5, w: 1, h: 0.25 },
      { x: 0, y: 0.75, w: 1, h: 0.25 },
    ],
  },
  {
    id: '4-top-1-bottom-3',
    name: '1 Topo + 3 Base',
    photoCount: 4,
    cells: [
      { x: 0, y: 0, w: 1, h: 0.6 },
      { x: 0, y: 0.6, w: 1 / 3, h: 0.4 },
      { x: 1 / 3, y: 0.6, w: 1 / 3, h: 0.4 },
      { x: 2 / 3, y: 0.6, w: 1 / 3, h: 0.4 },
    ],
  },
  {
    id: '4-left-1-right-3',
    name: '1 Esquerda + 3 Direita',
    photoCount: 4,
    cells: [
      { x: 0, y: 0, w: 0.6, h: 1 },
      { x: 0.6, y: 0, w: 0.4, h: 1 / 3 },
      { x: 0.6, y: 1 / 3, w: 0.4, h: 1 / 3 },
      { x: 0.6, y: 2 / 3, w: 0.4, h: 1 / 3 },
    ],
  },
  {
    id: '4-bento-asym',
    name: 'Mosaico Assimétrico',
    photoCount: 4,
    cells: [
      { x: 0, y: 0, w: 0.62, h: 0.55 },
      { x: 0.62, y: 0, w: 0.38, h: 0.4 },
      { x: 0, y: 0.55, w: 0.38, h: 0.45 },
      { x: 0.38, y: 0.4, w: 0.62, h: 0.6 },
    ],
  },
  {
    id: '4-editorial',
    name: 'Editorial 4',
    photoCount: 4,
    cells: [
      { x: 0, y: 0, w: 0.4, h: 0.65 },
      { x: 0.4, y: 0, w: 0.6, h: 0.35 },
      { x: 0.4, y: 0.35, w: 0.6, h: 0.3 },
      { x: 0, y: 0.65, w: 1, h: 0.35 },
    ],
  },

  // ===== 5 FOTOS =====
  {
    id: '5-top-2-bottom-3',
    name: '2 Topo + 3 Base',
    photoCount: 5,
    cells: [
      { x: 0, y: 0, w: 0.5, h: 0.52 },
      { x: 0.5, y: 0, w: 0.5, h: 0.52 },
      { x: 0, y: 0.52, w: 1 / 3, h: 0.48 },
      { x: 1 / 3, y: 0.52, w: 1 / 3, h: 0.48 },
      { x: 2 / 3, y: 0.52, w: 1 / 3, h: 0.48 },
    ],
  },
  {
    id: '5-top-3-bottom-2',
    name: '3 Topo + 2 Base',
    photoCount: 5,
    cells: [
      { x: 0, y: 0, w: 1 / 3, h: 0.48 },
      { x: 1 / 3, y: 0, w: 1 / 3, h: 0.48 },
      { x: 2 / 3, y: 0, w: 1 / 3, h: 0.48 },
      { x: 0, y: 0.48, w: 0.5, h: 0.52 },
      { x: 0.5, y: 0.48, w: 0.5, h: 0.52 },
    ],
  },
  {
    id: '5-hero-top-4',
    name: '1 Destaque + 4 Grade',
    photoCount: 5,
    cells: [
      { x: 0, y: 0, w: 1, h: 0.5 },
      { x: 0, y: 0.5, w: 0.5, h: 0.25 },
      { x: 0.5, y: 0.5, w: 0.5, h: 0.25 },
      { x: 0, y: 0.75, w: 0.5, h: 0.25 },
      { x: 0.5, y: 0.75, w: 0.5, h: 0.25 },
    ],
  },
  {
    id: '5-left-2-right-3',
    name: '2 Esquerda + 3 Direita',
    photoCount: 5,
    cells: [
      { x: 0, y: 0, w: 0.52, h: 0.5 },
      { x: 0, y: 0.5, w: 0.52, h: 0.5 },
      { x: 0.52, y: 0, w: 0.48, h: 1 / 3 },
      { x: 0.52, y: 1 / 3, w: 0.48, h: 1 / 3 },
      { x: 0.52, y: 2 / 3, w: 0.48, h: 1 / 3 },
    ],
  },
  {
    id: '5-center-focus',
    name: 'Mosaico 5 Dinâmico',
    photoCount: 5,
    cells: [
      { x: 0, y: 0, w: 0.58, h: 0.36 },
      { x: 0.58, y: 0, w: 0.42, h: 0.36 },
      { x: 0, y: 0.36, w: 0.42, h: 0.64 },
      { x: 0.42, y: 0.36, w: 0.58, h: 0.32 },
      { x: 0.42, y: 0.68, w: 0.58, h: 0.32 },
    ],
  },

  // ===== 6 FOTOS =====
  {
    id: '6-grid-2x3',
    name: 'Grade 2×3',
    photoCount: 6,
    cells: [
      { x: 0, y: 0, w: 0.5, h: 1 / 3 },
      { x: 0.5, y: 0, w: 0.5, h: 1 / 3 },
      { x: 0, y: 1 / 3, w: 0.5, h: 1 / 3 },
      { x: 0.5, y: 1 / 3, w: 0.5, h: 1 / 3 },
      { x: 0, y: 2 / 3, w: 0.5, h: 1 / 3 },
      { x: 0.5, y: 2 / 3, w: 0.5, h: 1 / 3 },
    ],
  },
  {
    id: '6-grid-3x2',
    name: 'Grade 3×2',
    photoCount: 6,
    cells: [
      { x: 0, y: 0, w: 1 / 3, h: 0.5 },
      { x: 1 / 3, y: 0, w: 1 / 3, h: 0.5 },
      { x: 2 / 3, y: 0, w: 1 / 3, h: 0.5 },
      { x: 0, y: 0.5, w: 1 / 3, h: 0.5 },
      { x: 1 / 3, y: 0.5, w: 1 / 3, h: 0.5 },
      { x: 2 / 3, y: 0.5, w: 1 / 3, h: 0.5 },
    ],
  },
  {
    id: '6-hero-1-5',
    name: '1 Grande + 5 Menores',
    photoCount: 6,
    cells: [
      { x: 0, y: 0, w: 2 / 3, h: 2 / 3 },
      { x: 2 / 3, y: 0, w: 1 / 3, h: 1 / 3 },
      { x: 2 / 3, y: 1 / 3, w: 1 / 3, h: 1 / 3 },
      { x: 0, y: 2 / 3, w: 1 / 3, h: 1 / 3 },
      { x: 1 / 3, y: 2 / 3, w: 1 / 3, h: 1 / 3 },
      { x: 2 / 3, y: 2 / 3, w: 1 / 3, h: 1 / 3 },
    ],
  },
  {
    id: '6-bento-editorial',
    name: 'Bento Editorial 6',
    photoCount: 6,
    cells: [
      { x: 0, y: 0, w: 0.5, h: 0.4 },
      { x: 0.5, y: 0, w: 0.5, h: 0.25 },
      { x: 0.5, y: 0.25, w: 0.5, h: 0.35 },
      { x: 0, y: 0.4, w: 0.5, h: 0.35 },
      { x: 0, y: 0.75, w: 0.5, h: 0.25 },
      { x: 0.5, y: 0.6, w: 0.5, h: 0.4 },
    ],
  },
  {
    id: '6-strips-mix',
    name: 'Mosaico 6 Variado',
    photoCount: 6,
    cells: [
      { x: 0, y: 0, w: 1, h: 0.34 },
      { x: 0, y: 0.34, w: 0.5, h: 0.33 },
      { x: 0.5, y: 0.34, w: 0.5, h: 0.33 },
      { x: 0, y: 0.67, w: 1 / 3, h: 0.33 },
      { x: 1 / 3, y: 0.67, w: 1 / 3, h: 0.33 },
      { x: 2 / 3, y: 0.67, w: 1 / 3, h: 0.33 },
    ],
  },
];

export function getLayoutById(layoutId: string): CollageLayout {
  return COLLAGE_LAYOUTS.find((l) => l.id === layoutId) ?? COLLAGE_LAYOUTS[0];
}
