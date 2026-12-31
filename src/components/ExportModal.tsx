import React, { useState } from 'react';
import { Download, FileArchive, Image as ImageIcon, X, Loader2 } from 'lucide-react';
import { AspectRatio, CollageScreen, ExportFormat, ExportScale } from '../types';
import { getExportDimensions } from '../utils/geometry';
import { exportAllScreensZip, exportSingleScreen } from '../utils/exporter';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  screens: CollageScreen[];
  activeScreenIndex: number;
  projectTitle: string;
  aspectRatio: AspectRatio;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  screens,
  activeScreenIndex,
  projectTitle,
  aspectRatio,
}) => {
  const [format, setFormat] = useState<ExportFormat>('image/jpeg');
  const [scale, setScale] = useState<ExportScale>(2);
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const dims = getExportDimensions(aspectRatio, scale);

  const handleExportSingle = async () => {
    setError(null);
    setIsExporting(true);
    try {
      await exportSingleScreen(
        screens[activeScreenIndex],
        activeScreenIndex,
        projectTitle,
        aspectRatio,
        format,
        scale
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao exportar tela');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportZip = async () => {
    setError(null);
    setIsExporting(true);
    setProgress({ current: 0, total: screens.length });
    try {
      await exportAllScreensZip(
        screens,
        projectTitle,
        aspectRatio,
        format,
        scale,
        (current, total) => setProgress({ current, total })
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao exportar ZIP');
    } finally {
      setIsExporting(false);
      setProgress(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Download className="h-5 w-5 text-indigo-500 dark:text-indigo-400" />
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">Exportar em Alta Qualidade</h2>
          </div>
          <button
            onClick={onClose}
            disabled={isExporting}
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Formato do arquivo
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setFormat('image/jpeg')}
                className={`rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                  format === 'image/jpeg'
                    ? 'border-indigo-500 bg-indigo-500/10 text-zinc-900 dark:text-white'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-700'
                }`}
              >
                <div className="text-sm font-semibold">JPG (95%)</div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Ideal para Instagram</div>
              </button>
              <button
                type="button"
                onClick={() => setFormat('image/png')}
                className={`rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                  format === 'image/png'
                    ? 'border-indigo-500 bg-indigo-500/10 text-zinc-900 dark:text-white'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-700'
                }`}
              >
                <div className="text-sm font-semibold">PNG (Sem perdas)</div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">Máxima nitidez</div>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Resolução ({aspectRatio})
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setScale(2)}
                className={`rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                  scale === 2
                    ? 'border-indigo-500 bg-indigo-500/10 text-zinc-900 dark:text-white'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-700'
                }`}
              >
                <div className="text-sm font-semibold">Ultra HD (2×)</div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {getExportDimensions(aspectRatio, 2).width}×
                  {getExportDimensions(aspectRatio, 2).height}px
                </div>
              </button>
              <button
                type="button"
                onClick={() => setScale(1)}
                className={`rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer ${
                  scale === 1
                    ? 'border-indigo-500 bg-indigo-500/10 text-zinc-900 dark:text-white'
                    : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-700'
                }`}
              >
                <div className="text-sm font-semibold">Padrão IG (1×)</div>
                <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  {getExportDimensions(aspectRatio, 1).width}×
                  {getExportDimensions(aspectRatio, 1).height}px
                </div>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-400">
            Processamento 100% local no seu navegador • Saída:{' '}
            <span className="font-medium text-zinc-900 dark:text-zinc-200">
              {dims.width}×{dims.height}px
            </span>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-300">
              {error}
            </div>
          )}

          {isExporting && progress && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-zinc-600 dark:text-zinc-300">
                <span>Gerando imagens...</span>
                <span>
                  {progress.current} / {progress.total}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div
                  className="h-full bg-indigo-500 transition-all duration-150"
                  style={{ width: `${(progress.current / progress.total) * 100}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={handleExportZip}
              disabled={isExporting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 transition-colors shadow-lg shadow-indigo-600/20 cursor-pointer"
            >
              {isExporting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileArchive className="h-4 w-4" />
              )}
              Baixar Todas ({screens.length} {screens.length === 1 ? 'tela' : 'telas'}) em .ZIP
            </button>

            <button
              type="button"
              onClick={handleExportSingle}
              disabled={isExporting}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-200 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800/60 dark:text-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <ImageIcon className="h-4 w-4" />
              Baixar Apenas Tela Atual (Tela {activeScreenIndex + 1})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
