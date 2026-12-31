import React from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Copy,
  Plus,
  Trash2,
} from 'lucide-react';
import { getLayoutById } from '../layouts';
import { AspectRatio, CollageScreen } from '../types';
import { computeCellRects, computeImagePlacement } from '../utils/geometry';

interface ScreensSidebarProps {
  screens: CollageScreen[];
  activeScreenIndex: number;
  aspectRatio: AspectRatio;
  onSelectScreen: (index: number) => void;
  onAddScreen: () => void;
  onDuplicateScreen: (index: number) => void;
  onDeleteScreen: (index: number) => void;
  onMoveScreen: (fromIndex: number, toIndex: number) => void;
}

const ScreenThumb: React.FC<{
  screen: CollageScreen;
  aspectRatio: AspectRatio;
}> = ({ screen, aspectRatio }) => {
  const thumbW = 84;
  const thumbH = aspectRatio === '4:5' ? 105 : 149;
  const layout = getLayoutById(screen.layoutId);
  const rects = computeCellRects(
    layout.cells,
    thumbW,
    thumbH,
    screen.style.gap,
    screen.style.padding
  );
  const radiusPx = Math.max(0, screen.style.radius * (thumbW / 1080));

  return (
    <div
      className="relative overflow-hidden rounded-md shadow-inner ring-1 ring-white/10 mx-auto"
      style={{
        width: `${thumbW}px`,
        height: `${thumbH}px`,
        backgroundColor: screen.style.backgroundColor,
      }}
    >
      {rects.map((rect, idx) => {
        const slot = screen.slots[idx];
        const placement = slot ? computeImagePlacement(slot, rect.w, rect.h) : null;
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: `${rect.x}px`,
              top: `${rect.y}px`,
              width: `${rect.w}px`,
              height: `${rect.h}px`,
              borderRadius: `${Math.min(radiusPx, rect.w / 2, rect.h / 2)}px`,
            }}
            className={`overflow-hidden ${slot ? '' : 'bg-zinc-800/70'}`}
          >
            {slot && placement && (
              <img
                src={slot.src}
                alt=""
                draggable={false}
                style={{
                  position: 'absolute',
                  left: `${placement.x}px`,
                  top: `${placement.y}px`,
                  width: `${placement.w}px`,
                  height: `${placement.h}px`,
                  maxWidth: 'none',
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

export const ScreensSidebar: React.FC<ScreensSidebarProps> = ({
  screens,
  activeScreenIndex,
  aspectRatio,
  onSelectScreen,
  onAddScreen,
  onDuplicateScreen,
  onDeleteScreen,
  onMoveScreen,
}) => {
  const reachedLimit = screens.length >= 20;

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-l border-zinc-200 bg-white/80 dark:border-zinc-800/80 dark:bg-zinc-900/70 transition-colors duration-150">
      <div className="p-3.5 border-b border-zinc-200 dark:border-zinc-800/80">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
            Telas ({screens.length}/20)
          </span>
        </div>

        <button
          type="button"
          onClick={onAddScreen}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors shadow-md shadow-indigo-600/20 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Adicionar Tela
        </button>

        {reachedLimit && (
          <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-2.5 text-[11px] leading-snug text-amber-800 dark:text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500 dark:text-amber-400 mt-0.5" />
            <div>
              <span className="font-semibold">Limite de 20 telas atingido.</span>{' '}
              O Instagram aceita até 20 slides por carrossel, mas você pode continuar se quiser.
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {screens.map((screen, idx) => {
          const isActive = idx === activeScreenIndex;
          return (
            <div
              key={screen.id}
              onClick={() => onSelectScreen(idx)}
              className={`group relative rounded-xl border p-2.5 transition-all cursor-pointer ${
                isActive
                  ? 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500'
                  : 'border-zinc-200 bg-zinc-50 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`text-[11px] font-semibold ${
                    isActive ? 'text-indigo-600 dark:text-indigo-300' : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  Tela {idx + 1}
                </span>

                <div
                  className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => e.stopPropagation()}
                >
                  {idx > 0 && (
                    <button
                      type="button"
                      onClick={() => onMoveScreen(idx, idx - 1)}
                      title="Mover para cima"
                      className="rounded p-1 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white cursor-pointer"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                  )}
                  {idx < screens.length - 1 && (
                    <button
                      type="button"
                      onClick={() => onMoveScreen(idx, idx + 1)}
                      title="Mover para baixo"
                      className="rounded p-1 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white cursor-pointer"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDuplicateScreen(idx)}
                    title="Duplicar tela"
                    className="rounded p-1 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white cursor-pointer"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                  {screens.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteScreen(idx)}
                      title="Excluir tela"
                      className="rounded p-1 text-zinc-500 hover:bg-red-600/15 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-red-600/20 dark:hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>

              <ScreenThumb screen={screen} aspectRatio={aspectRatio} />
            </div>
          );
        })}
      </div>
    </aside>
  );
};
