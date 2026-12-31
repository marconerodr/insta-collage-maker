import { PhotoSlot } from '../types';
import { savePhotoBlob } from './storage';

export function createId(prefix = 'id'): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}-${Date.now().toString(36)}`;
}

export function loadImageFile(file: File): Promise<PhotoSlot> {
  return new Promise((resolve, reject) => {
    const id = createId('photo');
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = async () => {
      try {
        await savePhotoBlob(id, file);
      } catch {
        // Non-fatal: still keep in-memory object URL if IndexedDB is unavailable
      }
      resolve({
        id,
        src: url,
        naturalWidth: img.naturalWidth || 1,
        naturalHeight: img.naturalHeight || 1,
        name: file.name,
        panX: 0,
        panY: 0,
        zoom: 1,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Não foi possível carregar a imagem: ${file.name}`));
    };
    img.src = url;
  });
}

export function isImageFile(file: File): boolean {
  return file.type.startsWith('image/');
}
