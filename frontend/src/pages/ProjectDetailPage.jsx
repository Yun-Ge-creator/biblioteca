import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Copy,
  FolderOpen,
  Image as ImageIcon,
  Pencil,
  Sparkles,
  Trash2
} from 'lucide-react';
import { api } from '../api/client.js';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { TimelineTab } from '../components/TimelineTab.jsx';
import { ScreenshotsTab } from '../components/ScreenshotsTab.jsx';
import { PromptsTab } from '../components/PromptsTab.jsx';
import { formatDateTime, formatRelativeTime, parseTags } from '../utils/format.js';

export function ProjectDetailPage({
  projectId,
  onBack,
  onEditProject,
  onDeleteProject,
  onProjectMutated
}) {
  const [project, setProject] = useState(null);
  const [entries, setEntries] = useState([]);
  const [screenshots, setScreenshots] = useState([]);
  const [prompts, setPrompts] = useState([]);
  const [activeTab, setActiveTab] = useState('timeline');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedPath, setCopiedPath] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [proj, ent, shots, prm] = await Promise.all([
        api.getProject(projectId),
        api.listEntries(projectId),
        api.listScreenshots(projectId),
        api.listPrompts(projectId)
      ]);
      setProject(proj);
      setEntries(ent);
      setScreenshots(shots);
      setPrompts(prm);
    } catch (err) {
      setError(err.message || 'Não foi possível carregar os dados do projeto.');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleStatusChange = async (nextStatus) => {
    if (!project) return;
    try {
      const updated = await api.updateProject(project.id, { status: nextStatus });
      setProject(updated);
      onProjectMutated();
    } catch (err) {
      setError(err.message || 'Não foi possível atualizar o status.');
    }
  };

  const handleCopyLocalPath = async () => {
    if (!project?.local_path) return;
    try {
      await navigator.clipboard.writeText(project.local_path);
      setCopiedPath(true);
      window.setTimeout(() => setCopiedPath(false), 1800);
    } catch {
      setError('Não foi possível copiar o caminho local.');
    }
  };

  const handleCreateEntry = async (payload) => {
    const created = await api.createEntry(projectId, payload);
    setEntries((prev) => [created, ...prev]);
    onProjectMutated();
  };

  const handleDeleteEntry = async (entryId) => {
    await api.deleteEntry(entryId);
    setEntries((prev) => prev.filter((item) => item.id !== entryId));
    onProjectMutated();
  };

  const handleUploadScreenshot = async (file, title) => {
    const created = await api.uploadScreenshot(projectId, file, title);
    setScreenshots((prev) => [created, ...prev]);
    onProjectMutated();
  };

  const handleDeleteScreenshot = async (shotId) => {
    await api.deleteScreenshot(shotId);
    setScreenshots((prev) => prev.filter((item) => item.id !== shotId));
    onProjectMutated();
  };

  const handleCreatePrompt = async (payload) => {
    const created = await api.createPrompt(projectId, payload);
    setPrompts((prev) => [created, ...prev]);
    onProjectMutated();
  };

  const handleUpdatePrompt = async (promptId, payload) => {
    const updated = await api.updatePrompt(promptId, payload);
    setPrompts((prev) => prev.map((item) => (item.id === promptId ? updated : item)));
    onProjectMutated();
  };

  const handleDeletePrompt = async (promptId) => {
    await api.deletePrompt(promptId);
    setPrompts((prev) => prev.filter((item) => item.id !== promptId));
    onProjectMutated();
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-page px-4 sm:px-6 py-6" aria-busy="true">
        <div className="h-8 w-40 rounded-md bg-surface-1 mb-5 animate-pulse" />
        <div className="h-36 rounded-lg border border-hairline bg-canvas animate-pulse" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-page px-4 sm:px-6 py-8">
        <p role="alert" className="rounded-lg border border-accent-pink bg-accent-pink/20 p-4 text-sm text-[#8f1d1d] mb-4">
          {error || 'Projeto não encontrado.'}
        </p>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-hairline bg-canvas px-3.5 text-sm font-medium text-ink hover:bg-surface-1"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar ao dashboard
        </button>
      </div>
    );
  }

  const tags = parseTags(project.tags);
  const lastUpdated = project.updated_at || project.created_at;
  const tabs = [
    { id: 'timeline', label: 'Linha do Tempo', count: entries.length, icon: Clock },
    { id: 'screenshots', label: 'Galeria de Prints', count: screenshots.length, icon: ImageIcon },
    { id: 'prompts', label: 'Cofre de Prompts', count: prompts.length, icon: Sparkles }
  ];

  return (
    <div className="mx-auto max-w-page px-4 sm:px-6 py-6">
      <div className="mb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 -ml-2 text-sm text-ink-muted hover:bg-surface-1 hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar aos projetos
        </button>
      </div>

      {error && (
        <div role="alert" className="mb-5 rounded-lg border border-accent-pink bg-accent-pink/20 p-3.5 text-sm text-[#8f1d1d]">
          {error}
        </div>
      )}

      {/* Cabeçalho do projeto */}
      <section className="rounded-lg border border-hairline bg-canvas p-5 sm:p-6 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="type-heading-md sm:text-2xl sm:font-bold text-ink break-words">
                {project.name}
              </h1>
              <StatusBadge status={project.status} />
            </div>

            {project.description && (
              <p className="mt-2 text-sm text-ink-muted leading-relaxed max-w-3xl break-words">
                {project.description}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              {tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-xs bg-surface-1 px-2 py-0.5 text-xs text-ink-soft"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <time
                dateTime={lastUpdated}
                title={formatDateTime(lastUpdated)}
                className="type-caption text-ink-faint tabular-nums"
              >
                Atualizado {formatRelativeTime(lastUpdated)}
              </time>
            </div>

            {project.local_path && (
              <div className="mt-4 inline-flex max-w-full items-center gap-2 rounded-md border border-hairline bg-surface-1/40 px-3 py-1.5">
                <FolderOpen className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                <code className="font-mono text-xs text-ink-soft truncate" title={project.local_path}>
                  {project.local_path}
                </code>
                <button
                  type="button"
                  onClick={handleCopyLocalPath}
                  aria-label="Copiar caminho da pasta local"
                  className="inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-xs font-medium text-ink-muted hover:bg-canvas hover:text-ink transition-colors shrink-0 whitespace-nowrap"
                >
                  {copiedPath ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-event-success" aria-hidden="true" />
                      <span className="text-[#0c6b2c]">Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Controles de status, editar e excluir */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center gap-2">
              <label htmlFor="detail-status-select" className="text-xs font-medium text-ink-muted">
                Status:
              </label>
              <select
                id="detail-status-select"
                value={project.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="h-8 rounded-md border border-hairline bg-canvas px-2.5 text-xs font-medium text-ink hover:border-ink-faint focus:border-primary transition-colors"
              >
                <option value="active">Ativo</option>
                <option value="paused">Pausado</option>
                <option value="done">Concluído</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => onEditProject(project, loadAll)}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-hairline bg-canvas px-3 text-xs font-medium text-ink hover:bg-surface-1 transition-colors"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Editar
            </button>

            {confirmingDelete ? (
              <div className="inline-flex items-center gap-1.5 rounded-md border border-accent-pink bg-accent-pink/25 px-2.5 py-1">
                <span className="text-xs font-medium text-[#8f1d1d]">Excluir projeto?</span>
                <button
                  type="button"
                  onClick={() => onDeleteProject(project.id)}
                  className="rounded-sm bg-[#c92a2a] px-2 py-0.5 text-xs font-medium text-canvas hover:bg-[#a61e1e] transition-colors"
                >
                  Confirmar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="rounded-sm bg-canvas px-2 py-0.5 text-xs font-medium text-ink-muted hover:text-ink transition-colors"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-hairline bg-canvas px-3 text-xs font-medium text-ink-muted hover:border-accent-pink hover:bg-accent-pink/25 hover:text-[#8f1d1d] transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Excluir
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Navegação em 3 abas */}
      <div
        role="tablist"
        aria-label="Seções do projeto"
        className="flex items-center gap-1.5 overflow-x-auto border-b border-hairline/70 pb-3 mb-6"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`panel-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors ${
                isSelected
                  ? 'bg-ink text-canvas'
                  : 'bg-canvas text-ink-muted border border-hairline hover:bg-surface-1 hover:text-ink'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
              <span
                className={`type-caption tabular-nums rounded-full px-1.5 py-0.5 ${
                  isSelected ? 'bg-canvas/20 text-canvas' : 'bg-surface-1 text-ink-muted'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Painel ativo */}
      <div id={`panel-${activeTab}`} role="tabpanel" aria-labelledby={`tab-${activeTab}`}>
        {activeTab === 'timeline' && (
          <TimelineTab
            entries={entries}
            onCreateEntry={handleCreateEntry}
            onDeleteEntry={handleDeleteEntry}
          />
        )}
        {activeTab === 'screenshots' && (
          <ScreenshotsTab
            screenshots={screenshots}
            onUploadScreenshot={handleUploadScreenshot}
            onDeleteScreenshot={handleDeleteScreenshot}
          />
        )}
        {activeTab === 'prompts' && (
          <PromptsTab
            prompts={prompts}
            onCreatePrompt={handleCreatePrompt}
            onUpdatePrompt={handleUpdatePrompt}
            onDeletePrompt={handleDeletePrompt}
          />
        )}
      </div>
    </div>
  );
}
