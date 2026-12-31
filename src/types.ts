export type AspectRatio = '4:5' | '9:16';

export interface NormalizedRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CollageLayout {
  id: string;
  name: string;
  photoCount: 1 | 2 | 3 | 4 | 5 | 6;
  cells: NormalizedRect[];
}

export interface PhotoSlot {
  id: string;
  src: string;
  naturalWidth: number;
  naturalHeight: number;
  name: string;
  /** Normalized horizontal pan in [-1, 1], 0 = centered */
  panX: number;
  /** Normalized vertical pan in [-1, 1], 0 = centered */
  panY: number;
  /** Zoom multiplier >= 1 */
  zoom: number;
}

export interface ScreenStyle {
  /** Spacing between photos in 1080px-base units (0 = no gap) */
  gap: number;
  /** Outer margin around the whole collage in 1080px-base units */
  padding: number;
  /** Corner radius in 1080px-base units */
  radius: number;
  /** Background color visible in gaps and outer padding */
  backgroundColor: string;
}

export interface CollageScreen {
  id: string;
  layoutId: string;
  slots: (PhotoSlot | null)[];
  style: ScreenStyle;
}

export interface CollageProject {
  id: string;
  title: string;
  aspectRatio: AspectRatio;
  screens: CollageScreen[];
}

export type ExportFormat = 'image/jpeg' | 'image/png';
export type ExportScale = 1 | 2;
