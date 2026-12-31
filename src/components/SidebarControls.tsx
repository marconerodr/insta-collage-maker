import React, { useState } from 'react';
import { LayoutGrid, SlidersHorizontal, Check } from 'lucide-react';
import { COLLAGE_LAYOUTS, getLayoutById } from '../layouts';
import { ScreenStyle } from '../types';
import { LayoutIcon } from './LayoutIcon';

interface SidebarControlsProps {
  currentLayoutId: string;
  currentStyle: ScreenStyle;
  totalScreens: number;
  onSelectLayout: (layoutId: string) => void;
  onChangeStyle: (updater: (prev: ScreenStyle) => ScreenStyle) => void;
  onApplyStyleToAll: () => void;
}

const PHOTO_COUNTS = [1, 2, 3, 4, 5, 6] as const;

const BG_PRESETS = [
  { label: 'Branco', color: '#ffffff' },
  { label: 'Preto', color: '#09090b' },
  { label: 'Creme', color: '#f5f2eb' },
  { label: 'Cinza Claro', color: '#e4e4e7' },
  { label: 'Rosa Suave', color: '#fce7f3' },
  { label: 'Azul Céu', color: '#e0f2fe' },
  { label: 'Verde Menta', color: '#dcfce7' },
];

export const SidebarControls: React.FC<SidebarControlsProps> = ({
  currentLayoutId,
  currentStyle,
  totalScreens,
  onSelectLayout,
  onChangeStyle,
  onApplyStyleToAll,
}) => {
  const activeLayout = getLayoutById(currentLayoutId);
  const [filterCount, setFilterCount] = useState<number | 'all'>(activeLayout.photoCount);
  const [appliedAllFeedback, setAppliedAllFeedback] = useState(false);

  const visibleLayouts =
    filterCount === 'all'
      ? COLLAGE_LAYOUTS
      : COLLAGE_LAYOUTS.filter((l) => l.photoCount === filterCount);

  const handleApplyAll = () => {
    onApplyStyleToAll();
    setAppliedAllFeedback(true);
    setTimeout(() => setAppliedAllFeedback(false), 1800);
  };

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-r border-zinc-200 bg-white/80 dark:border-zinc-800/80 dark:bg-zinc-900/70 overflow-y-auto transition-colors duration-150">
      {/* Section: Layouts / Seção de Mosaicos */}
      <div className="p-4 border-b border-zinc-200 dark:border-zinc-800/80">
        <div className="flex items-center gap-2 mb-3">
          <LayoutGrid className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
            Mosaicos (1 a 6 fotos)
          </h2>
        </div>

        {/* Filter by photo count / Filtro por quantidade de fotos */}
        <div className="flex items-center gap-1 mb-3">
          <button
            type="button"
            onClick={() => setFilterCount('all')}
            className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
              filterCount === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-zinc-100 text-zinc-600 hover:text-zinc-900 dark:bg-zinc-800/80 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            Todos
          </button>
          {PHOTO_COUNTS.map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => setFilterCount(count)}
              className={`flex-1 rounded-lg py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                filterCount === count
                  ? 'bg-indigo-600 text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:text-zinc-900 dark:bg-zinc-800/80 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              {count}
            </button>
          ))}
        </div>

        {/* Layout grid / Grade de layouts */}
        <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto pr-1">
          {visibleLayouts.map((layout) => {
            const isActive = layout.id === currentLayoutId;
            return (
              <button
                key={layout.id}
                type="button"
                onClick={() => onSelectLayout(layout.id)}
                title={layout.name}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-2 transition-all cursor-pointer ${
                  isActive
                    ? 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500 dark:bg-indigo-500/15'
                    : 'border-zinc-200 bg-zinc-50 hover:border-zinc-300 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-zinc-700 dark:hover:bg-zinc-900'
                }`}
              >
                <LayoutIcon layout={layout} active={isActive} />
                <span className="w-full truncate text-center text-[10px] font-medium text-zinc-700 dark:text-zinc-300">
                  {layout.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section: Spacing & Style / Seção de Espaçamento e Estilo */}
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
            Espaçamento e Estilo
          </h2>
        </div>

        {/* Gap */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-zinc-700 dark:text-zinc-300 font-medium">Espaço entre fotos</span>
            <div className="flex items-center gap-2">
              <span className="tabular-nums text-zinc-500 dark:text-zinc-400">
                {currentStyle.gap === 0 ? 'Zero' : `${currentStyle.gap}px`}
              </span>
              {currentStyle.gap !== 0 && (
                <button
                  type="button"
                  onClick={() => onChangeStyle((s) => ({ ...s, gap: 0 }))}
                  className="rounded bg-zinc-200 px-1.5 py-0.5 text-[10px] font-medium text-indigo-600 hover:bg-zinc-300 dark:bg-zinc-800 dark:text-indigo-300 dark:hover:bg-zinc-700 cursor-pointer"
                >
                  Zerar
                </button>
              )}
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={60}
            step={1}
            value={currentStyle.gap}
            onChange={(e) =>
              onChangeStyle((s) => ({ ...s, gap: Number(e.target.value) }))
            }
            className="w-full accent-indigo-500 cursor-pointer"
          />
        </div>

        {/* Outer Padding */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-zinc-700 dark:text-zinc-300 font-medium">Borda externa</span>
            <div className="flex items-center gap-2">
              <span className="tabular-nums text-zinc-500 dark:text-zinc-400">
                {currentStyle.padding === 0 ? 'Zero' : `${currentStyle.padding}px`}
              </span>
              {currentStyle.padding !== 0 && (
                <button
                  type="button"
                  onClick={() => onChangeStyle((s) => ({ ...s, padding: 0 }))}
                  className="rounded bg-zinc-200 px-1.5 py-0.5 text-[10px] font-medium text-indigo-600 hover:bg-zinc-300 dark:bg-zinc-800 dark:text-indigo-300 dark:hover:bg-zinc-700 cursor-pointer"
                >
                  Zerar
                </button>
              )}
            </div>
          </div>
          <input
            type="range"
            min={0}
            max={80}
            step={1}
            value={currentStyle.padding}
            onChange={(e) =>
              onChangeStyle((s) => ({ ...s, padding: Number(e.target.value) }))
            }
            className="w-full accent-indigo-500 cursor-pointer"
          />
        </div>

        {/* Corner Radius */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-zinc-700 dark:text-zinc-300 font-medium">Cantos arredondados</span>
            <span className="tabular-nums text-zinc-500 dark:text-zinc-400">
              {currentStyle.radius === 0 ? 'Reto' : `${currentStyle.radius}px`}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={48}
            step={1}
            value={currentStyle.radius}
            onChange={(e) =>
              onChangeStyle((s) => ({ ...s, radius: Number(e.target.value) }))
            }
            className="w-full accent-indigo-500 cursor-pointer"
          />
        </div>

        {/* Background Color */}
        <div>
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-zinc-700 dark:text-zinc-300 font-medium">Cor de fundo</span>
            <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 uppercase">
              {currentStyle.backgroundColor}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {BG_PRESETS.map((preset) => {
              const isSelected =
                currentStyle.backgroundColor.toLowerCase() === preset.color.toLowerCase();
              return (
                <button
                  key={preset.color}
                  type="button"
                  title={preset.label}
                  onClick={() =>
                    onChangeStyle((s) => ({ ...s, backgroundColor: preset.color }))
                  }
                  style={{ backgroundColor: preset.color }}
                  className={`h-7 w-7 rounded-full border transition-transform cursor-pointer ${
                    isSelected
                      ? 'scale-110 border-indigo-500 ring-2 ring-indigo-500/60 dark:border-indigo-400'
                      : 'border-zinc-300 hover:scale-105 dark:border-zinc-600'
                  }`}
                />
              );
            })}
            <label
              title="Escolher cor personalizada"
              className="relative flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-zinc-400 bg-zinc-100 text-[10px] font-bold text-zinc-700 hover:border-zinc-600 dark:border-zinc-500 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-300 cursor-pointer overflow-hidden"
            >
              +
              <input
                type="color"
                value={currentStyle.backgroundColor}
                onChange={(e) =>
                  onChangeStyle((s) => ({ ...s, backgroundColor: e.target.value }))
                }
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {totalScreens > 1 && (
          <button
            type="button"
            onClick={handleApplyAll}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-zinc-300 bg-zinc-100 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            {appliedAllFeedback ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
                <span className="text-emerald-600 dark:text-emerald-300">Aplicado em todas as telas!</span>
              </>
            ) : (
              <span>Aplicar estilo em todas as telas</span>
            )}
          </button>
        )}
      </div>
    </aside>
  );
};
