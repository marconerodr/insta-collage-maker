import { useEffect, useState } from 'react';
import {
  Download,
  FolderPlus,
  Images,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Sun,
  Moon,
} from 'lucide-react';
import { CollageCanvas } from './components/CollageCanvas';
import { ExportModal } from './components/ExportModal';
import { NewProjectModal } from './components/NewProjectModal';
import { ScreensSidebar } from './components/ScreensSidebar';
import { SidebarControls } from './components/SidebarControls';
import { getLayoutById } from './layouts';
import {
  AspectRatio,
  CollageProject,
  CollageScreen,
  PhotoSlot,
  ScreenStyle,
} from './types';
import { createId } from './utils/imageLoader';
import {
  clearAllSavedPhotos,
  clonePhotoBlob,
  loadSavedProjectState,
  saveProjectState,
} from './utils/storage';

const DEFAULT_STYLE: ScreenStyle = {
  gap: 8,
  padding: 0,
  radius: 0,
  backgroundColor: '#ffffff',
};

function createEmptyScreen(
  layoutId = '2-split-h',
  style: ScreenStyle = DEFAULT_STYLE
): CollageScreen {
  const layout = getLayoutById(layoutId);
  return {
    id: createId('screen'),
    layoutId: layout.id,
    slots: Array.from({ length: layout.cells.length }, () => null),
    style: { ...style },
  };
}

function createInitialProject(
  title: string,
  aspectRatio: AspectRatio
): CollageProject {
  return {
    id: createId('proj'),
    title,
    aspectRatio,
    screens: [createEmptyScreen('2-split-h', DEFAULT_STYLE)],
  };
}

export function App() {
  const [project, setProject] = useState<CollageProject>(() =>
    createInitialProject('Meu Post', '4:5')
  );
  const [hasChosenInitialFormat, setHasChosenInitialFormat] = useState(false);
  const [isHydrating, setIsHydrating] = useState(true);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [isNewProjectModalOpen, setIsNewProjectModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [activeScreenIndex, setActiveScreenIndex] = useState(0);
  const [selectedCellIndex, setSelectedCellIndex] = useState<number | null>(null);
  const [showLimitToast, setShowLimitToast] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('instacollage-theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  // Sync theme class with <html> element / Sincroniza classe de tema no <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('instacollage-theme', theme);
  }, [theme]);

  const activeScreen = project.screens[activeScreenIndex] ?? project.screens[0];

  // Restore last saved project on startup
  useEffect(() => {
    let cancelled = false;
    loadSavedProjectState()
      .then((saved) => {
        if (cancelled) return;
        if (saved) {
          setProject(saved.project);
          setActiveScreenIndex(saved.activeScreenIndex);
          setHasChosenInitialFormat(true);
          setIsNewProjectModalOpen(false);
        } else {
          setIsNewProjectModalOpen(true);
        }
      })
      .catch(() => {
        if (!cancelled) setIsNewProjectModalOpen(true);
      })
      .finally(() => {
        if (!cancelled) setIsHydrating(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Auto-save project state whenever project or active screen changes
  useEffect(() => {
    if (isHydrating || !hasChosenInitialFormat) return;
    setSaveStatus('saving');
    const timer = setTimeout(() => {
      saveProjectState(project, activeScreenIndex)
        .then(() => setSaveStatus('saved'))
        .catch(() => setSaveStatus('saved'));
    }, 250);
    return () => clearTimeout(timer);
  }, [project, activeScreenIndex, isHydrating, hasChosenInitialFormat]);

  const handleCreateProject = (title: string, aspectRatio: AspectRatio) => {
    clearAllSavedPhotos().catch(() => {});
    const fresh = createInitialProject(title, aspectRatio);
    setProject(fresh);
    setActiveScreenIndex(0);
    setSelectedCellIndex(null);
    setHasChosenInitialFormat(true);
    setIsNewProjectModalOpen(false);
    setShowLimitToast(false);
  };

  const updateActiveScreen = (updater: (screen: CollageScreen) => CollageScreen) => {
    setProject((prev) => ({
      ...prev,
      screens: prev.screens.map((s, idx) =>
        idx === activeScreenIndex ? updater(s) : s
      ),
    }));
  };

  const handleSelectLayout = (layoutId: string) => {
    const nextLayout = getLayoutById(layoutId);
    updateActiveScreen((screen) => {
      const targetCount = nextLayout.cells.length;
      const nextSlots: (PhotoSlot | null)[] = Array.from(
        { length: targetCount },
        (_, i) => screen.slots[i] ?? null
      );
      return {
        ...screen,
        layoutId: nextLayout.id,
        slots: nextSlots,
      };
    });
    setSelectedCellIndex(null);
  };

  const handleChangeStyle = (updater: (prev: ScreenStyle) => ScreenStyle) => {
    updateActiveScreen((screen) => ({
      ...screen,
      style: updater(screen.style),
    }));
  };

  const handleApplyStyleToAll = () => {
    const styleToCopy = { ...activeScreen.style };
    setProject((prev) => ({
      ...prev,
      screens: prev.screens.map((s) => ({
        ...s,
        style: { ...styleToCopy },
      })),
    }));
  };

  const handleUpdateSlot = (
    cellIndex: number,
    updater: (slot: PhotoSlot | null) => PhotoSlot | null
  ) => {
    updateActiveScreen((screen) => ({
      ...screen,
      slots: screen.slots.map((slot, i) => (i === cellIndex ? updater(slot) : slot)),
    }));
  };

  const handleSwapSlots = (fromIndex: number, toIndex: number) => {
    updateActiveScreen((screen) => {
      const next = [...screen.slots];
      const temp = next[fromIndex] ?? null;
      next[fromIndex] = next[toIndex] ?? null;
      next[toIndex] = temp;
      return { ...screen, slots: next };
    });
  };

  const handleAssignFilesToCells = (startIndex: number, photos: PhotoSlot[]) => {
    updateActiveScreen((screen) => {
      const next = [...screen.slots];
      let photoCursor = 0;

      // First place at startIndex
      if (startIndex < next.length && photoCursor < photos.length) {
        next[startIndex] = photos[photoCursor++];
      }

      // Then fill any remaining empty slots
      for (let i = 0; i < next.length && photoCursor < photos.length; i++) {
        if (next[i] === null) {
          next[i] = photos[photoCursor++];
        }
      }

      return { ...screen, slots: next };
    });
  };

  const handleAddScreen = () => {
    const nextCount = project.screens.length + 1;
    const newScreen = createEmptyScreen(activeScreen.layoutId, activeScreen.style);
    setProject((prev) => ({
      ...prev,
      screens: [...prev.screens, newScreen],
    }));
    setActiveScreenIndex(project.screens.length);
    setSelectedCellIndex(null);

    if (nextCount === 20) {
      setShowLimitToast(true);
      setTimeout(() => setShowLimitToast(false), 5000);
    }
  };

  const handleDuplicateScreen = (index: number) => {
    const source = project.screens[index];
    if (!source) return;
    const copy: CollageScreen = {
      ...source,
      id: createId('screen'),
      style: { ...source.style },
      slots: source.slots.map((s) => {
        if (!s) return null;
        const newId = createId('photo');
        clonePhotoBlob(s.id, newId).catch(() => {});
        return { ...s, id: newId };
      }),
    };
    const nextCount = project.screens.length + 1;
    setProject((prev) => {
      const next = [...prev.screens];
      next.splice(index + 1, 0, copy);
      return { ...prev, screens: next };
    });
    setActiveScreenIndex(index + 1);
    setSelectedCellIndex(null);

    if (nextCount === 20) {
      setShowLimitToast(true);
      setTimeout(() => setShowLimitToast(false), 5000);
    }
  };

  const handleDeleteScreen = (index: number) => {
    if (project.screens.length <= 1) return;
    setProject((prev) => ({
      ...prev,
      screens: prev.screens.filter((_, i) => i !== index),
    }));
    setActiveScreenIndex((prevIdx) => {
      if (prevIdx > index) return prevIdx - 1;
      if (prevIdx === index) return Math.max(0, index - 1);
      return prevIdx;
    });
    setSelectedCellIndex(null);
  };

  const handleMoveScreen = (fromIndex: number, toIndex: number) => {
    setProject((prev) => {
      const next = [...prev.screens];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return { ...prev, screens: next };
    });
    if (activeScreenIndex === fromIndex) {
      setActiveScreenIndex(toIndex);
    } else if (activeScreenIndex === toIndex) {
      setActiveScreenIndex(fromIndex);
    }
  };

  const handleToggleAspectRatio = () => {
    setProject((prev) => ({
      ...prev,
      aspectRatio: prev.aspectRatio === '4:5' ? '9:16' : '4:5',
    }));
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-zinc-100 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100 transition-colors duration-150">
      {/* Top Bar / Barra Superior */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 bg-white/90 px-4 dark:border-zinc-800/80 dark:bg-zinc-900/90">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-500 via-pink-500 to-indigo-500 text-white shadow">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="text-sm font-bold tracking-tight text-zinc-900 dark:text-white">
            InstaCollage
          </span>

          <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800 mx-1" />

          <input
            type="text"
            value={project.title}
            onChange={(e) =>
              setProject((prev) => ({ ...prev, title: e.target.value }))
            }
            className="w-44 rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-medium text-zinc-800 hover:border-zinc-300 focus:border-indigo-500 focus:bg-white focus:outline-none dark:text-zinc-200 dark:hover:border-zinc-700 dark:focus:bg-zinc-950"
            title="Clique para renomear o projeto"
          />

          <button
            type="button"
            onClick={handleToggleAspectRatio}
            title="Clique para alternar entre 4:5 e 9:16"
            className="rounded-lg border border-zinc-300 bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:bg-zinc-200/70 dark:border-zinc-700/80 dark:bg-zinc-800/80 dark:text-indigo-300 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            {project.aspectRatio}
          </button>

          {hasChosenInitialFormat && (
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              <CheckCircle2
                className={`h-3.5 w-3.5 ${
                  saveStatus === 'saved'
                    ? 'text-emerald-500 dark:text-emerald-400'
                    : 'text-amber-500 dark:text-amber-400 animate-pulse'
                }`}
              />
              {saveStatus === 'saved' ? 'Salvo' : 'Salvando...'}
            </span>
          )}
        </div>

        <div className="hidden lg:flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <Images className="h-3.5 w-3.5 text-zinc-400 dark:text-zinc-500" />
          <span>
            Arraste a foto para enquadrar • Use <strong className="text-zinc-700 dark:text-zinc-300">Trocar</strong> para mudar de espaço
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            title={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
            aria-label="Alternar tema claro/escuro"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100 text-zinc-700 hover:bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-600" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsNewProjectModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-100 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <FolderPlus className="h-3.5 w-3.5" />
            Novo Projeto
          </button>

          <button
            type="button"
            onClick={() => setIsExportModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-600/20 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar
          </button>
        </div>
      </header>

      {/* Main Studio Area / Área Principal */}
      <main className="relative flex flex-1 overflow-hidden">
        <SidebarControls
          currentLayoutId={activeScreen.layoutId}
          currentStyle={activeScreen.style}
          totalScreens={project.screens.length}
          onSelectLayout={handleSelectLayout}
          onChangeStyle={handleChangeStyle}
          onApplyStyleToAll={handleApplyStyleToAll}
        />

        <section className="relative flex-1 bg-zinc-200/70 dark:bg-zinc-950 overflow-hidden transition-colors duration-150">
          {showLimitToast && (
            <div className="absolute top-4 left-1/2 z-30 -translate-x-1/2 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-white/95 px-4 py-2.5 text-xs text-amber-800 shadow-2xl backdrop-blur-md dark:bg-zinc-900/95 dark:text-amber-200">
              <AlertTriangle className="h-4 w-4 text-amber-500 dark:text-amber-400 shrink-0" />
              <span>
                Você atingiu <strong>20 telas</strong> (limite máximo de um carrossel no Instagram).
              </span>
            </div>
          )}

          <CollageCanvas
            screen={activeScreen}
            aspectRatio={project.aspectRatio}
            selectedCellIndex={selectedCellIndex}
            onSelectCell={setSelectedCellIndex}
            onUpdateSlot={handleUpdateSlot}
            onSwapSlots={handleSwapSlots}
            onAssignFilesToCells={handleAssignFilesToCells}
          />
        </section>

        <ScreensSidebar
          screens={project.screens}
          activeScreenIndex={activeScreenIndex}
          aspectRatio={project.aspectRatio}
          onSelectScreen={(idx) => {
            setActiveScreenIndex(idx);
            setSelectedCellIndex(null);
          }}
          onAddScreen={handleAddScreen}
          onDuplicateScreen={handleDuplicateScreen}
          onDeleteScreen={handleDeleteScreen}
          onMoveScreen={handleMoveScreen}
        />
      </main>

      <NewProjectModal
        isOpen={isNewProjectModalOpen}
        canClose={hasChosenInitialFormat}
        onClose={() => setIsNewProjectModalOpen(false)}
        onCreate={handleCreateProject}
      />

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        screens={project.screens}
        activeScreenIndex={activeScreenIndex}
        projectTitle={project.title}
        aspectRatio={project.aspectRatio}
      />
    </div>
  );
}

export default App;
