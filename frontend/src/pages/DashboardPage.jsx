import { useMemo, useState } from 'react';
import {
  BookOpen,
  Clock,
  FolderOpen,
  Image as ImageIcon,
  Plus,
  Search,
  Sparkles
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { parseTags } from '../utils/format.js';

const STATUS_FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'active', label: 'Ativos' },
  { value: 'paused', label: 'Pausados' },
  { value: 'done', label: 'Concluídos' }
];

export function DashboardPage({ projects, loading, error, onOpenProject, onOpenNewProject }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return projects.filter((project) => {
      if (statusFilter !== 'all' && project.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      const haystack = `${project.name} ${project.description} ${project.tags}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [projects, statusFilter, search]);

  return (
    <div>
      {/* Faixa de abertura com gradiente atmosférico Develop / Preview / Ship em escala de hero */}
      <section className="hero-mesh-backdrop border-b border-hairline bg-canvas">
        <div className="mx-auto max-w-page px-4 sm:px-6 py-10 sm:py-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="type-caption-mono uppercase tracking-wider text-body mb-2">
                Local-First · Diário de Bordo
              </p>
              <h1 className="type-display-lg text-ink">Seus projetos de vibecoding.</h1>
              <p className="mt-2 text-base text-body leading-relaxed">
                Centralize decisões, capturas de tela e prompts reutilizáveis em um só lugar — salvo
                apenas na sua máquina.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenNewProject}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-sm bg-primary px-4 text-sm font-medium text-on-primary hover:bg-ink/90 transition-colors self-start sm:self-auto"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Novo Projeto
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-page px-4 sm:px-6 py-8">
        {/* Barra de busca e filtros por status */}
        {projects.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <label htmlFor="dashboard-search" className="sr-only">
                Buscar projetos por nome, descrição ou tag
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute"
                aria-hidden="true"
              />
              <input
                id="dashboard-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nome ou tag..."
                className="w-full h-9 rounded-sm border border-hairline bg-canvas pl-9 pr-3 text-sm text-ink placeholder:text-mute focus:border-ink transition-colors"
              />
            </div>

            <div role="group" aria-label="Filtrar projetos por status" className="flex flex-wrap items-center gap-1.5">
              {STATUS_FILTERS.map((item) => {
                const active = statusFilter === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setStatusFilter(item.value)}
                    aria-pressed={active}
                    className={`h-8 rounded-pill-sm px-3.5 text-sm transition-colors ${
                      active
                        ? 'bg-primary text-on-primary font-medium'
                        : 'bg-canvas text-body border border-hairline hover:bg-canvas-soft-2 hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {error && (
          <div role="alert" className="mb-6 rounded-md bg-error-soft p-4 text-sm text-error-deep">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-48 rounded-md bg-canvas p-6 shadow-subtle animate-pulse"
              >
                <div className="h-5 w-2/3 rounded bg-canvas-soft-2 mb-3" />
                <div className="h-4 w-full rounded bg-canvas-soft-2 mb-2" />
                <div className="h-4 w-4/5 rounded bg-canvas-soft-2" />
              </div>
            ))}
          </div>
        ) : projects.length === 0 ? (
          /* Estado vazio amigável */
          <section
            aria-labelledby="empty-dashboard-heading"
            className="rounded-lg bg-canvas p-10 sm:p-14 text-center shadow-subtle"
          >
            <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-canvas-soft-2 text-ink">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 id="empty-dashboard-heading" className="type-display-sm text-ink">
              Sua Biblioteca está vazia.
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-body leading-relaxed">
              Crie seu primeiro projeto para começar a registrar a linha do tempo, salvar prints com{' '}
              <kbd className="font-mono text-xs px-1.5 py-0.5 rounded bg-canvas-soft-2 border border-hairline">
                Ctrl+V
              </kbd>{' '}
              e montar seu cofre de prompts.
            </p>
            <button
              type="button"
              onClick={onOpenNewProject}
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-sm bg-primary px-4 text-sm font-medium text-on-primary hover:bg-ink/90 transition-colors"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Criar primeiro projeto
            </button>
          </section>
        ) : filteredProjects.length === 0 ? (
          <div className="rounded-lg border border-dashed border-hairline bg-canvas-soft p-10 text-center">
            <p className="text-sm font-medium text-ink">Nenhum projeto encontrado para esse filtro.</p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setSearch('');
              }}
              className="mt-3 text-sm font-medium text-link hover:underline"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => {
              const tags = parseTags(project.tags);
              const visibleTags = tags.slice(0, 3);
              const extraTagsCount = tags.length - visibleTags.length;

              return (
                <article
                  key={project.id}
                  className="group flex flex-col rounded-md bg-canvas shadow-soft-stack transition-shadow hover:shadow-float-stack overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProject(project.id)}
                    className="flex flex-1 flex-col p-6 text-left w-full"
                  >
                    <div className="flex items-start justify-between gap-3 w-full">
                      <h2
                        className="text-lg font-semibold tracking-[-0.02em] text-ink truncate min-w-0 flex-1 group-hover:text-link-deep transition-colors"
                        title={project.name}
                      >
                        {project.name}
                      </h2>
                      <StatusBadge status={project.status} />
                    </div>

                    <p className="mt-2.5 text-sm text-body line-clamp-2 min-h-[2.5rem] break-words w-full">
                      {project.description || 'Sem descrição cadastrada.'}
                    </p>

                    {visibleTags.length > 0 && (
                      <div className="mt-4 flex flex-wrap items-center gap-1.5 w-full">
                        {visibleTags.map((tag) => (
                          <span
                            key={tag}
                            title={tag}
                            className="inline-block max-w-[130px] truncate rounded-full bg-canvas-soft-2 px-2.5 py-0.5 type-caption-mono text-body"
                          >
                            #{tag}
                          </span>
                        ))}
                        {extraTagsCount > 0 && (
                          <span className="inline-block rounded-full bg-canvas-soft-2 px-2 py-0.5 type-caption-mono text-mute">
                            +{extraTagsCount}
                          </span>
                        )}
                      </div>
                    )}

                    {project.local_path && (
                      <div className="mt-4 flex items-center gap-1.5 text-mute w-full min-w-0">
                        <FolderOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="type-caption-mono truncate" title={project.local_path}>
                          {project.local_path}
                        </span>
                      </div>
                    )}

                    {/* Contadores no rodapé do card com tabular-nums para alinhamento limpo */}
                    <div className="mt-auto pt-5 w-full">
                      <div className="flex items-center justify-between gap-2 border-t border-hairline pt-3.5 type-caption-mono tabular-nums text-body">
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                          <Clock className="h-3.5 w-3.5 text-mute shrink-0" aria-hidden="true" />
                          {project.entries_count ?? 0}{' '}
                          {(project.entries_count ?? 0) === 1 ? 'nota' : 'notas'}
                        </span>
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                          <ImageIcon className="h-3.5 w-3.5 text-mute shrink-0" aria-hidden="true" />
                          {project.screenshots_count ?? 0}{' '}
                          {(project.screenshots_count ?? 0) === 1 ? 'print' : 'prints'}
                        </span>
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                          <Sparkles className="h-3.5 w-3.5 text-mute shrink-0" aria-hidden="true" />
                          {project.prompts_count ?? 0}{' '}
                          {(project.prompts_count ?? 0) === 1 ? 'prompt' : 'prompts'}
                        </span>
                      </div>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
