import { useCallback, useEffect, useState } from 'react';
import { BookMarked, Plus } from 'lucide-react';
import { api } from './api/client.js';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { ProjectDetailPage } from './pages/ProjectDetailPage.jsx';
import { ProjectModal } from './components/ProjectModal.jsx';

function parseProjectIdFromHash() {
  const match = window.location.hash.match(/^#\/project\/(\d+)$/);
  return match ? Number(match[1]) : null;
}

export default function App() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState(() => parseProjectIdFromHash());

  // Estado do modal de criar/editar projeto
  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: 'create',
    initialData: null,
    afterSave: null
  });

  const fetchProjects = useCallback(async () => {
    setError('');
    try {
      const list = await api.listProjects();
      setProjects(list);
    } catch (err) {
      setError(
        err.message ||
          'Não foi possível conectar ao servidor local (http://localhost:3001). Verifique se o backend está em execução.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    const handleHashChange = () => {
      setSelectedProjectId(parseProjectIdFromHash());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateToDashboard = () => {
    window.location.hash = '';
    setSelectedProjectId(null);
  };

  const navigateToProject = (projectId) => {
    window.location.hash = `#/project/${projectId}`;
    setSelectedProjectId(projectId);
  };

  const openCreateModal = () => {
    setModalState({
      isOpen: true,
      mode: 'create',
      initialData: null,
      afterSave: null
    });
  };

  const openEditModal = (project, afterSave = null) => {
    setModalState({
      isOpen: true,
      mode: 'edit',
      initialData: project,
      afterSave
    });
  };

  const closeModal = () => {
    setModalState((prev) => ({ ...prev, isOpen: false }));
  };

  const handleSaveProject = async (payload) => {
    if (modalState.mode === 'edit' && modalState.initialData) {
      await api.updateProject(modalState.initialData.id, payload);
      await fetchProjects();
      if (typeof modalState.afterSave === 'function') {
        await modalState.afterSave();
      }
    } else {
      const created = await api.createProject(payload);
      await fetchProjects();
      navigateToProject(created.id);
    }
  };

  const handleDeleteProject = async (projectId) => {
    await api.deleteProject(projectId);
    await fetchProjects();
    navigateToDashboard();
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas-soft text-ink">
      {/* Nav-bar fixa seguindo DESIGN.md (64px, canvas branco, hairline) */}
      <header className="sticky top-0 z-30 h-16 border-b border-hairline bg-canvas/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-page items-center justify-between gap-4 px-4 sm:px-6">
          <nav aria-label="Navegação principal" className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={navigateToDashboard}
              className="inline-flex items-center gap-2.5 text-ink hover:opacity-80 transition-opacity"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-primary text-on-primary shrink-0">
                <BookMarked className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-base font-semibold tracking-[-0.02em]">Biblioteca</span>
            </button>

            <span className="hidden sm:inline-block h-4 w-px bg-hairline" aria-hidden="true" />
            <span className="hidden sm:inline-block type-caption-mono text-mute">v0.1 · local</span>
          </nav>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-8 items-center gap-1.5 rounded-sm bg-primary px-3 text-sm font-medium text-on-primary hover:bg-ink/90 transition-colors shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Novo Projeto</span>
          </button>
        </div>
      </header>

      <main className="flex-1">
        {selectedProjectId ? (
          <ProjectDetailPage
            projectId={selectedProjectId}
            onBack={navigateToDashboard}
            onEditProject={openEditModal}
            onDeleteProject={handleDeleteProject}
            onProjectMutated={fetchProjects}
          />
        ) : (
          <DashboardPage
            projects={projects}
            loading={loading}
            error={error}
            onOpenProject={navigateToProject}
            onOpenNewProject={openCreateModal}
          />
        )}
      </main>

      <footer className="border-t border-hairline bg-canvas py-5">
        <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-2 px-4 sm:px-6 text-xs text-mute">
          <span className="type-caption-mono">Biblioteca · SQLite + Uploads locais em ./data</span>
          <span>100% Local-First</span>
        </div>
      </footer>

      <ProjectModal
        isOpen={modalState.isOpen}
        mode={modalState.mode}
        initialData={modalState.initialData}
        onClose={closeModal}
        onSubmit={handleSaveProject}
      />
    </div>
  );
}
