import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Clock,
  Copy,
  FolderOpen,
  Image as ImageIcon,
  Plus,
  Search,
  Sparkles
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { formatDateTime, formatRelativeTime, parseTags } from '../utils/format.js';

const STATUS_FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'active', label: 'Ativos' },
  { value: 'paused', label: 'Pausados' },
  { value: 'done', label: 'Concluídos' }
];

export function DashboardPage({ projects, loading, error, onOpenProject, onOpenNewProject }) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [copiedProjectId, setCopiedProjectId] = useState(null);

  const kpis = useMemo(() => {
    return projects.reduce(
      (acc, project) => {
        acc.total += 1;
        if (project.status === 'active') acc.active += 1;
        acc.entries += Number(project.entries_count ?? 0);
        acc.screenshots += Number(project.screenshots_count ?? 0);
        acc.prompts += Number(project.prompts_count ?? 0);
        return acc;
      },
      { total: 0, active: 0, entries: 0, screenshots: 0, prompts: 0 }
    );
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return projects.filter((project) => {
      if (statusFilter !== 'all' && project.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      const haystack = `${project.name} ${project.description} ${project.tags} ${project.local_path}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [projects, statusFilter, search]);

  const handleCopyPath = async (project) => {
    if (!project.local_path) return;
    try {
      await navigator.clipboard.writeText(project.local_path);
      setCopiedProjectId(project.id);
      window.setTimeout(() => {
        setCopiedProjectId((current) => (current === project.id ? null : current));
      }, 1800);
    } catch {
      // Fallback silencioso caso a permissão de clipboard falhe no navegador
    }
  };

  const kpiItems = [
    { label: 'Total de Projetos', value: kpis.total },
    { label: 'Ativos', value: kpis.active },
    { label: 'Notas', value: kpis.entries },
    { label: 'Prints', value: kpis.screenshots },
    { label: 'Prompts', value: kpis.prompts }
  ];

  return (
    <div className="mx-auto max-w-page px-4 sm:px-6 py-6 sm:py-8">
      {/* Faixa superior compacta (sem CTA duplicado — único CTA principal vive no header) */}
      <section className="mb-6">
        <h1 className="type-display-lg text-ink">
          Seus projetos de{' '}
          <span className="relative inline-block">
            vibecoding
            <svg
              aria-hidden="true"
              viewBox="0 0 180 14"
              fill="none"
              className="pointer-events-none absolute -bottom-1.5 left-0 w-full h-3"
              preserveAspectRatio="none"
            >
              <path
                d="M2 10.5C42 3.5 118 2 178 8.5"
                stroke="#f6a6a6"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h1>
        <p className="mt-2 text-sm sm:text-base text-ink-muted max-w-2xl">
          Diário de bordo local-first com histórico, capturas de tela e cofre de prompts salvos na sua máquina.
        </p>
      </section>

      {/* Barra de KPIs discretos com tabular-nums */}
      <section aria-label="Resumo da Biblioteca" className="mb-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {kpiItems.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-hairline bg-canvas px-4 py-3 flex flex-col justify-between min-w-0"
            >
              <span className="type-caption text-ink-muted truncate">{item.label}</span>
              <span className="mt-1 text-2xl font-bold tracking-[-0.02em] text-ink tabular-nums">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Barra de busca e filtros por status */}
      {projects.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="relative flex-1 max-w-sm">
            <label htmlFor="dashboard-search" className="sr-only">
              Buscar projetos por nome, descrição, tag ou caminho
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
              aria-hidden="true"
            />
            <input
              id="dashboard-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome, tag ou caminho..."
              className="w-full h-9 rounded-md border border-hairline bg-canvas pl-9 pr-3 text-sm text-ink placeholder:text-ink-faint hover:border-ink-faint focus:border-primary transition-colors"
            />
          </div>

          <div
            role="group"
            aria-label="Filtrar projetos por status"
            className="flex flex-wrap items-center gap-1.5"
          >
            {STATUS_FILTERS.map((item) => {
              const active = statusFilter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setStatusFilter(item.value)}
                  aria-pressed={active}
                  className={`h-8 rounded-full px-3.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-ink text-canvas'
                      : 'bg-canvas text-ink-muted border border-hairline hover:bg-surface-1 hover:text-ink'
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
        <div role="alert" className="mb-6 rounded-lg border border-accent-pink bg-accent-pink/20 p-4 text-sm text-[#8f1d1d]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy="true">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-52 rounded-lg border border-hairline bg-canvas p-5 animate-pulse"
            >
              <div className="h-5 w-2/3 rounded-md bg-surface-1 mb-3" />
              <div className="h-4 w-full rounded-md bg-surface-1 mb-2" />
              <div className="h-4 w-4/5 rounded-md bg-surface-1" />
            </div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <section
          aria-labelledby="empty-dashboard-heading"
          className="rounded-lg border border-hairline bg-canvas p-10 sm:p-12 text-center"
        >
          <div className="mx-auto mb-3.5 inline-flex h-11 w-11 items-center justify-center rounded-full bg-surface-1 text-ink">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 id="empty-dashboard-heading" className="type-heading-md text-ink">
            Sua Biblioteca está vazia
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted leading-relaxed">
            Crie seu primeiro projeto para registrar a linha do tempo, colar prints com{' '}
            <kbd className="font-mono text-xs px-1.5 py-0.5 rounded-xs bg-surface-1 text-ink-soft">
              Ctrl+V
            </kbd>{' '}
            e guardar seus melhores prompts.
          </p>
          <button
            type="button"
            onClick={onOpenNewProject}
            className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-md border border-hairline bg-canvas px-4 text-sm font-medium text-ink hover:bg-surface-1 transition-colors"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Criar primeiro projeto
          </button>
        </section>
      ) : filteredProjects.length === 0 ? (
        <div className="rounded-lg border border-dashed border-hairline bg-canvas p-10 text-center">
          <p className="text-sm font-medium text-ink">Nenhum projeto encontrado para esse filtro.</p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('all');
              setSearch('');
            }}
            className="mt-2.5 text-sm font-medium text-primary-deep hover:underline"
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProjects.map((project) => {
            const tags = parseTags(project.tags);
            const visibleTags = tags.slice(0, 3);
            const extraTagsCount = tags.length - visibleTags.length;
            const lastUpdated = project.updated_at || project.created_at;
            const isCopied = copiedProjectId === project.id;

            return (
              <article
                key={project.id}
                className="group flex flex-col rounded-lg border border-hairline bg-canvas transition-colors hover:border-ink-soft/60 overflow-hidden"
              >
                {/* Área principal clicável para abrir o projeto */}
                <button
                  type="button"
                  onClick={() => onOpenProject(project.id)}
                  className="flex flex-1 flex-col p-4 pb-3 text-left w-full"
                >
                  <div className="flex items-start justify-between gap-2.5 w-full">
                    <h2
                      className="type-heading-sm text-ink truncate min-w-0 flex-1 group-hover:text-primary-deep transition-colors"
                      title={project.name}
                    >
                      {project.name}
                    </h2>
                    <StatusBadge status={project.status} />
                  </div>

                  <p className="mt-1.5 text-sm text-ink-muted line-clamp-2 min-h-[2.5rem] break-words w-full">
                    {project.description || 'Sem descrição cadastrada.'}
                  </p>

                  {visibleTags.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5 w-full">
                      {visibleTags.map((tag) => (
                        <span
                          key={tag}
                          title={tag}
                          className="inline-block max-w-[120px] truncate rounded-xs bg-surface-1 px-2 py-0.5 text-xs text-ink-soft"
                        >
                          #{tag}
                        </span>
                      ))}
                      {extraTagsCount > 0 && (
                        <span className="inline-block rounded-xs bg-surface-1 px-1.5 py-0.5 text-xs text-ink-muted tabular-nums">
                          +{extraTagsCount}
                        </span>
                      )}
                    </div>
                  )}
                </button>

                {/* Rodapé fora do button principal (evita botões aninhados e garante a11y) */}
                <div className="px-4 pb-3.5 pt-2 space-y-2.5">
                  {project.local_path && (
                    <div className="flex items-center justify-between gap-2 rounded-md bg-surface-1/65 px-2.5 py-1.5 min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0 flex-1 text-ink-muted">
                        <FolderOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span
                          className="font-mono text-xs text-ink-soft truncate"
                          title={project.local_path}
                        >
                          {project.local_path}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyPath(project)}
                        aria-label={`Copiar caminho local de ${project.name}`}
                        className="inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-xs font-medium text-ink-muted hover:bg-canvas hover:text-ink transition-colors shrink-0 whitespace-nowrap"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3 text-event-success" aria-hidden="true" />
                            <span className="text-[#0c6b2c]">Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>Copiar</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 border-t border-hairline/70 pt-2.5 text-xs text-ink-muted tabular-nums">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="inline-flex items-center gap-1 whitespace-nowrap" title="Notas na linha do tempo">
                        <Clock className="h-3.5 w-3.5 text-ink-faint shrink-0" aria-hidden="true" />
                        {project.entries_count ?? 0}
                      </span>
                      <span className="inline-flex items-center gap-1 whitespace-nowrap" title="Prints salvos">
                        <ImageIcon className="h-3.5 w-3.5 text-ink-faint shrink-0" aria-hidden="true" />
                        {project.screenshots_count ?? 0}
                      </span>
                      <span className="inline-flex items-center gap-1 whitespace-nowrap" title="Prompts no cofre">
                        <Sparkles className="h-3.5 w-3.5 text-ink-faint shrink-0" aria-hidden="true" />
                        {project.prompts_count ?? 0}
                      </span>
                    </div>

                    <time
                      dateTime={lastUpdated}
                      title={`Atualizado em ${formatDateTime(lastUpdated)}`}
                      className="text-xs text-ink-faint whitespace-nowrap truncate"
                    >
                      {formatRelativeTime(lastUpdated)}
                    </time>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
