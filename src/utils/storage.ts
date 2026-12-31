import { CollageProject, PhotoSlot } from '../types';

const DB_NAME = 'instacollage-db';
const DB_VERSION = 1;
const STORE_PROJECT = 'project';
const STORE_PHOTOS = 'photos';
const ACTIVE_PROJECT_KEY = 'current';

interface StoredSlot {
  id: string;
  naturalWidth: number;
  naturalHeight: number;
  name: string;
  panX: number;
  panY: number;
  zoom: number;
}

interface StoredScreen {
  id: string;
  layoutId: string;
  slots: (StoredSlot | null)[];
  style: CollageProject['screens'][number]['style'];
}

export interface StoredProjectState {
  id: string;
  title: string;
  aspectRatio: CollageProject['aspectRatio'];
  activeScreenIndex: number;
  screens: StoredScreen[];
  updatedAt: number;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_PROJECT)) {
        db.createObjectStore(STORE_PROJECT);
      }
      if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
        db.createObjectStore(STORE_PHOTOS);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function savePhotoBlob(photoId: string, blob: Blob): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PHOTOS, 'readwrite');
    tx.objectStore(STORE_PHOTOS).put(blob, photoId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getPhotoBlob(photoId: string): Promise<Blob | undefined> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PHOTOS, 'readonly');
    const req = tx.objectStore(STORE_PHOTOS).get(photoId);
    req.onsuccess = () => resolve(req.result as Blob | undefined);
    req.onerror = () => reject(req.error);
  });
}

export async function saveProjectState(
  project: CollageProject,
  activeScreenIndex: number
): Promise<void> {
  const db = await openDatabase();
  const payload: StoredProjectState = {
    id: project.id,
    title: project.title,
    aspectRatio: project.aspectRatio,
    activeScreenIndex,
    updatedAt: Date.now(),
    screens: project.screens.map((screen) => ({
      id: screen.id,
      layoutId: screen.layoutId,
      style: { ...screen.style },
      slots: screen.slots.map((slot) =>
        slot
          ? {
              id: slot.id,
              naturalWidth: slot.naturalWidth,
              naturalHeight: slot.naturalHeight,
              name: slot.name,
              panX: slot.panX,
              panY: slot.panY,
              zoom: slot.zoom,
            }
          : null
      ),
    })),
  };

  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECT, 'readwrite');
    tx.objectStore(STORE_PROJECT).put(payload, ACTIVE_PROJECT_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadSavedProjectState(): Promise<{
  project: CollageProject;
  activeScreenIndex: number;
} | null> {
  const db = await openDatabase();
  const stored = await new Promise<StoredProjectState | undefined>((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECT, 'readonly');
    const req = tx.objectStore(STORE_PROJECT).get(ACTIVE_PROJECT_KEY);
    req.onsuccess = () => resolve(req.result as StoredProjectState | undefined);
    req.onerror = () => reject(req.error);
  });

  if (!stored || !stored.screens || stored.screens.length === 0) {
    return null;
  }

  // Rehydrate photo blobs into fresh Object URLs
  const screens = await Promise.all(
    stored.screens.map(async (screen) => {
      const slots: (PhotoSlot | null)[] = await Promise.all(
        screen.slots.map(async (slot) => {
          if (!slot) return null;
          const blob = await getPhotoBlob(slot.id);
          if (!blob) return null;
          return {
            ...slot,
            src: URL.createObjectURL(blob),
          };
        })
      );

      return {
        id: screen.id,
        layoutId: screen.layoutId,
        style: screen.style,
        slots,
      };
    })
  );

  return {
    project: {
      id: stored.id,
      title: stored.title,
      aspectRatio: stored.aspectRatio,
      screens,
    },
    activeScreenIndex: Math.min(
      Math.max(0, stored.activeScreenIndex ?? 0),
      screens.length - 1
    ),
  };
}

export async function clearAllSavedPhotos(): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PHOTOS, 'readwrite');
    tx.objectStore(STORE_PHOTOS).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clonePhotoBlob(sourcePhotoId: string, newPhotoId: string): Promise<void> {
  const blob = await getPhotoBlob(sourcePhotoId);
  if (blob) {
    await savePhotoBlob(newPhotoId, blob);
  }
}
