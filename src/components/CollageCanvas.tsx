import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ImagePlus,
  RotateCcw,
  Trash2,
  ZoomIn,
  ZoomOut,
  Replace,
} from 'lucide-react';
import { getLayoutById } from '../layouts';
import { AspectRatio, CollageScreen, PhotoSlot } from '../types';
import { clamp, computeCellRects, computeImagePlacement } from '../utils/geometry';
import { isImageFile, loadImageFile } from '../utils/imageLoader';

interface CollageCanvasProps {
  screen: CollageScreen;
  aspectRatio: AspectRatio;
  selectedCellIndex: number | null;
  onSelectCell: (index: number | null) => void;
  onUpdateSlot: (index: number, updater: (slot: PhotoSlot | null) => PhotoSlot | null) => void;
  onSwapSlots: (fromIndex: number, toIndex: number) => void;
  onAssignFilesToCells: (startIndex: number, photos: PhotoSlot[]) => void;
}

export const CollageCanvas: React.FC<CollageCanvasProps> = ({
  screen,
  aspectRatio,
  selectedCellIndex,
  onSelectCell,
  onUpdateSlot,
  onSwapSlots,
  onAssignFilesToCells,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pendingCellIndexRef = useRef<number>(0);

  const [boxSize, setBoxSize] = useState<{ w: number; h: number }>({ w: 400, h: 500 });
  const [dragOverCell, setDragOverCell] = useState<number | null>(null);
  const [draggingSlotIndex, setDraggingSlotIndex] = useState<number | null>(null);

  const panStateRef = useRef<{
    cellIndex: number;
    startX: number;
    startY: number;
    initialPanX: number;
    initialPanY: number;
    maxSlackX: number;
    maxSlackY: number;
  } | null>(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const updateSize = () => {
      const availW = Math.max(200, el.clientWidth - 24);
      const availH = Math.max(200, el.clientHeight - 24);
      const targetRatio = aspectRatio === '4:5' ? 4 / 5 : 9 / 16;

      let w = availW;
      let h = w / targetRatio;
      if (h > availH) {
        h = availH;
        w = h * targetRatio;
      }
      setBoxSize({ w: Math.floor(w), h: Math.floor(h) });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [aspectRatio]);

  const layout = getLayoutById(screen.layoutId);
  const cellRects = computeCellRects(
    layout.cells,
    boxSize.w,
    boxSize.h,
    screen.style.gap,
    screen.style.padding
  );
  const radiusPx = Math.max(0, screen.style.radius * (boxSize.w / 1080));

  const openFilePickerForCell = (cellIndex: number) => {
    pendingCellIndexRef.current = cellIndex;
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).filter(isImageFile);
    if (files.length === 0) return;
    const loaded = await Promise.all(files.map(loadImageFile));
    onAssignFilesToCells(pendingCellIndexRef.current, loaded);
  };

  const handleCellPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    cellIndex: number,
    slot: PhotoSlot
  ) => {
    if ((e.target as HTMLElement).closest('[data-no-pan="true"]')) return;
    if (e.button !== 0) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    onSelectCell(cellIndex);

    const rect = cellRects[cellIndex];
    const placement = computeImagePlacement(slot, rect.w, rect.h);

    panStateRef.current = {
      cellIndex,
      startX: e.clientX,
      startY: e.clientY,
      initialPanX: slot.panX,
      initialPanY: slot.panY,
      maxSlackX: placement.maxSlackX,
      maxSlackY: placement.maxSlackY,
    };
  };

  const handleCellPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = panStateRef.current;
    if (!st) return;

    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;

    onUpdateSlot(st.cellIndex, (prev) => {
      if (!prev) return prev;
      const nextPanX =
        st.maxSlackX > 0.5 ? clamp(st.initialPanX + dx / st.maxSlackX, -1, 1) : 0;
      const nextPanY =
        st.maxSlackY > 0.5 ? clamp(st.initialPanY + dy / st.maxSlackY, -1, 1) : 0;
      return { ...prev, panX: nextPanX, panY: nextPanY };
    });
  };

  const handleCellPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (panStateRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
      panStateRef.current = null;
    }
  };

  const handleCellWheel = (e: React.WheelEvent<HTMLDivElement>, cellIndex: number) => {
    const slot = screen.slots[cellIndex];
    if (!slot) return;
    e.preventDefault();
    const delta = -e.deltaY * 0.0018;
    onUpdateSlot(cellIndex, (prev) => {
      if (!prev) return prev;
      return { ...prev, zoom: clamp(Number((prev.zoom + delta).toFixed(3)), 1, 3) };
    });
  };

  const handleDropOnCell = async (e: React.DragEvent<HTMLDivElement>, targetIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverCell(null);

    const swapSource = e.dataTransfer.getData('application/x-collage-slot');
    if (swapSource !== '') {
      const fromIndex = Number(swapSource);
      if (!Number.isNaN(fromIndex) && fromIndex !== targetIndex) {
        onSwapSlots(fromIndex, targetIndex);
        onSelectCell(targetIndex);
      }
      setDraggingSlotIndex(null);
      return;
    }

    const files = Array.from(e.dataTransfer.files ?? []).filter(isImageFile);
    if (files.length > 0) {
      const loaded = await Promise.all(files.map(loadImageFile));
      onAssignFilesToCells(targetIndex, loaded);
      onSelectCell(targetIndex);
    }
  };

  const selectedSlot =
    selectedCellIndex !== null ? screen.slots[selectedCellIndex] ?? null : null;

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileInputChange}
      />

      <div
        ref={wrapperRef}
        className="flex flex-1 w-full items-center justify-center overflow-hidden p-3"
        onClick={(e) => {
          if (e.target === e.currentTarget) onSelectCell(null);
        }}
      >
        <div
          className="relative shrink-0 shadow-2xl ring-1 ring-white/10 transition-[background-color] duration-150 select-none overflow-hidden"
          style={{
            width: `${boxSize.w}px`,
            height: `${boxSize.h}px`,
            backgroundColor: screen.style.backgroundColor,
          }}
        >
          {cellRects.map((rect, idx) => {
            const slot = screen.slots[idx] ?? null;
            const isSelected = selectedCellIndex === idx;
            const isDragTarget = dragOverCell === idx;
            const isBeingDragged = draggingSlotIndex === idx;

            const placement = slot
              ? computeImagePlacement(slot, rect.w, rect.h)
              : null;

            return (
              <div
                key={idx}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverCell !== idx) setDragOverCell(idx);
                }}
                onDragLeave={() => {
                  if (dragOverCell === idx) setDragOverCell(null);
                }}
                onDrop={(e) => handleDropOnCell(e, idx)}
                style={{
                  position: 'absolute',
                  left: `${rect.x}px`,
                  top: `${rect.y}px`,
                  width: `${rect.w}px`,
                  height: `${rect.h}px`,
                  borderRadius: `${Math.min(radiusPx, rect.w / 2, rect.h / 2)}px`,
                }}
                className={`group overflow-hidden transition-shadow ${
                  isDragTarget
                    ? 'ring-2 ring-indigo-400 ring-offset-1 ring-offset-zinc-950 z-20'
                    : isSelected
                    ? 'ring-2 ring-indigo-500 z-10'
                    : ''
                } ${isBeingDragged ? 'opacity-50' : ''}`}
              >
                {slot && placement ? (
                  <div
                    className="relative h-full w-full cursor-grab active:cursor-grabbing touch-none"
                    onPointerDown={(e) => handleCellPointerDown(e, idx, slot)}
                    onPointerMove={handleCellPointerMove}
                    onPointerUp={handleCellPointerUp}
                    onPointerCancel={handleCellPointerUp}
                    onWheel={(e) => handleCellWheel(e, idx)}
                  >
                    <img
                      src={slot.src}
                      alt={slot.name}
                      draggable={false}
                      style={{
                        position: 'absolute',
                        left: `${placement.x}px`,
                        top: `${placement.y}px`,
                        width: `${placement.w}px`,
                        height: `${placement.h}px`,
                        maxWidth: 'none',
                        pointerEvents: 'none',
                      }}
                    />

                    {/* Swap Drag Handle */}
                    <div
                      data-no-pan="true"
                      draggable
                      onDragStart={(e) => {
                        e.stopPropagation();
                        e.dataTransfer.effectAllowed = 'move';
                        e.dataTransfer.setData('application/x-collage-slot', String(idx));
                        setDraggingSlotIndex(idx);
                      }}
                      onDragEnd={() => {
                        setDraggingSlotIndex(null);
                        setDragOverCell(null);
                      }}
                      title="Arraste para trocar com outro espaço"
                      className="absolute top-2 left-2 flex items-center gap-1 rounded-lg bg-black/70 px-2 py-1 text-[11px] font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm cursor-grab active:cursor-grabbing shadow-md"
                    >
                      <ArrowLeftRight className="h-3 w-3 text-indigo-300" />
                      <span>Trocar</span>
                    </div>

                    {/* Cell Quick Actions */}
                    <div
                      data-no-pan="true"
                      className="absolute top-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openFilePickerForCell(idx);
                        }}
                        title="Substituir foto"
                        className="rounded-lg bg-black/70 p-1.5 text-white hover:bg-black/90 backdrop-blur-sm cursor-pointer"
                      >
                        <Replace className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateSlot(idx, (prev) =>
                            prev ? { ...prev, panX: 0, panY: 0, zoom: 1 } : prev
                          );
                        }}
                        title="Centralizar foto"
                        className="rounded-lg bg-black/70 p-1.5 text-white hover:bg-black/90 backdrop-blur-sm cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateSlot(idx, () => null);
                          if (selectedCellIndex === idx) onSelectCell(null);
                        }}
                        title="Remover foto"
                        className="rounded-lg bg-black/70 p-1.5 text-red-300 hover:bg-red-600 hover:text-white backdrop-blur-sm cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openFilePickerForCell(idx)}
                    className={`flex h-full w-full flex-col items-center justify-center gap-1.5 border border-dashed transition-colors cursor-pointer ${
                      isDragTarget
                        ? 'border-indigo-400 bg-indigo-500/20 text-indigo-200'
                        : 'border-zinc-500/50 bg-zinc-900/35 text-zinc-400 hover:bg-zinc-900/55 hover:text-zinc-200'
                    }`}
                  >
                    <ImagePlus className="h-5 w-5 opacity-80" />
                    <span className="text-[11px] font-medium px-2 text-center">
                      Adicionar foto
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating Zoom & Framing Bar for selected cell / Barra flutuante de zoom */}
      {selectedCellIndex !== null && selectedSlot && (
        <div className="mb-3 flex items-center gap-3 rounded-full border border-zinc-200 bg-white/95 px-4 py-1.5 text-xs text-zinc-800 shadow-xl backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/95 dark:text-zinc-200">
          <span className="text-zinc-500 dark:text-zinc-400 font-medium">Espaço {selectedCellIndex + 1}</span>
          <div className="h-3.5 w-px bg-zinc-300 dark:bg-zinc-700" />
          <button
            type="button"
            onClick={() =>
              onUpdateSlot(selectedCellIndex, (prev) =>
                prev ? { ...prev, zoom: clamp(Number((prev.zoom - 0.15).toFixed(2)), 1, 3) } : prev
              )
            }
            className="rounded p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            title="Diminuir zoom"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={selectedSlot.zoom}
            onChange={(e) => {
              const val = Number(e.target.value);
              onUpdateSlot(selectedCellIndex, (prev) =>
                prev ? { ...prev, zoom: val } : prev
              );
            }}
            className="w-28 accent-indigo-500 cursor-pointer"
          />
          <button
            type="button"
            onClick={() =>
              onUpdateSlot(selectedCellIndex, (prev) =>
                prev ? { ...prev, zoom: clamp(Number((prev.zoom + 0.15).toFixed(2)), 1, 3) } : prev
              )
            }
            className="rounded p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
            title="Aumentar zoom"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <span className="w-10 text-right tabular-nums text-zinc-500 dark:text-zinc-400">
            {selectedSlot.zoom.toFixed(1)}×
          </span>
          <div className="h-3.5 w-px bg-zinc-300 dark:bg-zinc-700" />
          <button
            type="button"
            onClick={() =>
              onUpdateSlot(selectedCellIndex, (prev) =>
                prev ? { ...prev, panX: 0, panY: 0, zoom: 1 } : prev
              )
            }
            className="text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 font-medium cursor-pointer"
          >
            Resetar
          </button>
        </div>
      )}
    </div>
  );
};
