import React, { useState } from 'react';
import { AspectRatio } from '../types';
import { Sparkles, Smartphone, RectangleVertical } from 'lucide-react';

interface NewProjectModalProps {
  isOpen: boolean;
  canClose: boolean;
  onClose: () => void;
  onCreate: (title: string, aspectRatio: AspectRatio) => void;
}

export const NewProjectModal: React.FC<NewProjectModalProps> = ({
  isOpen,
  canClose,
  onClose,
  onCreate,
}) => {
  const [title, setTitle] = useState('Meu Post');
  const [selectedRatio, setSelectedRatio] = useState<AspectRatio>('4:5');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(title.trim() || 'Meu Post', selectedRatio);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-500 via-pink-500 to-indigo-500 text-white shadow-md">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">Novo Projeto</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Escolha o formato do seu post no Instagram
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Nome do projeto (opcional)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Viagem RJ, Look da Semana..."
              className="w-full rounded-xl border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-white dark:placeholder-zinc-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              Formato da Tela
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedRatio('4:5')}
                className={`group flex flex-col items-center rounded-xl border p-4 text-center transition-all cursor-pointer ${
                  selectedRatio === '4:5'
                    ? 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500'
                    : 'border-zinc-200 bg-zinc-50 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-zinc-700'
                }`}
              >
                <div className="mb-3 flex h-20 items-center justify-center">
                  <div
                    className={`h-16 w-[51px] rounded-md border-2 flex items-center justify-center transition-colors ${
                      selectedRatio === '4:5'
                        ? 'border-indigo-500 bg-indigo-500/20 text-indigo-600 dark:border-indigo-400 dark:text-indigo-300'
                        : 'border-zinc-300 bg-zinc-200/70 text-zinc-500 dark:border-zinc-600 dark:bg-zinc-800/50 dark:text-zinc-400'
                    }`}
                  >
                    <RectangleVertical className="h-5 w-5" />
                  </div>
                </div>
                <span className="text-sm font-semibold text-zinc-900 dark:text-white">4:5 — Feed / Carrossel</span>
                <span className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Retrato clássico • 2160×2700px
                </span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRatio('9:16')}
                className={`group flex flex-col items-center rounded-xl border p-4 text-center transition-all cursor-pointer ${
                  selectedRatio === '9:16'
                    ? 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500'
                    : 'border-zinc-200 bg-zinc-50 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-zinc-700'
                }`}
              >
                <div className="mb-3 flex h-20 items-center justify-center">
                  <div
                    className={`h-20 w-[45px] rounded-md border-2 flex items-center justify-center transition-colors ${
                      selectedRatio === '9:16'
                        ? 'border-indigo-500 bg-indigo-500/20 text-indigo-600 dark:border-indigo-400 dark:text-indigo-300'
                        : 'border-zinc-300 bg-zinc-200/70 text-zinc-500 dark:border-zinc-600 dark:bg-zinc-800/50 dark:text-zinc-400'
                    }`}
                  >
                    <Smartphone className="h-5 w-5" />
                  </div>
                </div>
                <span className="text-sm font-semibold text-zinc-900 dark:text-white">9:16 — Stories / Reels</span>
                <span className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Tela cheia vertical • 2160×3840px
                </span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            {canClose && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-zinc-300 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
            )}
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-600/20 cursor-pointer"
            >
              Começar Colagem
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
