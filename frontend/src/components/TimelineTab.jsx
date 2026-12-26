import { useMemo, useState } from 'react';
import { Clock, Plus, Search, Trash2 } from 'lucide-react';
import { ENTRY_TYPE_META, formatDateTime } from '../utils/format.js';

const TYPE_FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'update', label: 'Atualização' },
  { value: 'bug', label: 'Bug' },
  { value: 'decision', label: 'Decisão' },
  { value: 'note', label: 'Nota' }
];

export function TimelineTab({ entries, onCreateEntry, onDeleteEntry }) {
  const [type, setType] = useState('update');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Filtros v0.2
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filteredEntries = useMemo(() => {
    const query = search.trim().toLowerCase();
    return entries.filter((entry) => {
      if (typeFilter !== 'all' && entry.type !== typeFilter) {
        return false;
      }
      if (!query) return true;
      const haystack = `${entry.title} ${entry.content}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [entries, typeFilter, search]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!title.trim()) {
      setError('Dê um título curto para a entrada.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onCreateEntry({
        type,
        title: title.trim(),
        content: content.trim()
      });
      setTitle('');
      setContent('');
    } catch (err) {
      setError(err.message || 'Erro ao registrar entrada.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Formulário rápido no topo */}
      <section
        aria-labelledby="timeline-form-heading"
        className="rounded-lg border border-hairline bg-canvas p-5"
      >
        <div className="mb-4">
          <p className="type-caption font-medium text-ink-muted">Novo registro</p>
          <h2 id="timeline-form-heading" className="type-heading-sm text-ink">
            Adicionar à linha do tempo
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-3">
              <label htmlFor="entry-type" className="block text-xs font-medium text-ink-muted mb-1.5">
                Tipo
              </label>
              <select
                id="entry-type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full h-9 rounded-md border border-hairline bg-canvas px-3 text-sm text-ink hover:border-ink-faint focus:border-primary transition-colors"
              >
                <option value="update">Atualização</option>
                <option value="bug">Bug</option>
                <option value="decision">Decisão</option>
                <option value="note">Nota</option>
              </select>
            </div>

            <div className="sm:col-span-9">
              <label htmlFor="entry-title" className="block text-xs font-medium text-ink-muted mb-1.5">
                Título <span className="text-event-warning">*</span>
              </label>
              <input
                id="entry-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Troquei o driver do SQLite para node:sqlite nativo"
                className="w-full h-9 rounded-md border border-hairline bg-canvas px-3 text-sm text-ink placeholder:text-ink-faint hover:border-ink-faint focus:border-primary transition-colors"
              />
            </div>
          </div>

          <div>
            <label htmlFor="entry-content" className="block text-xs font-medium text-ink-muted mb-1.5">
              Descrição / detalhes
            </label>
            <textarea
              id="entry-content"
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Contexto, aprendizados, links ou próximos passos..."
              className="w-full rounded-md border border-hairline bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-faint hover:border-ink-faint focus:border-primary transition-colors resize-y"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-md bg-accent-pink/30 px-3 py-2 text-sm text-[#8f1d1d]">
              {error}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-ink px-4 text-sm font-medium text-canvas hover:bg-ink-soft disabled:opacity-60 transition-colors"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Registrando...' : 'Registrar entrada'}
            </button>
          </div>
        </form>
      </section>

      {/* Filtro por tipo e busca textual */}
      {entries.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <label htmlFor="timeline-search" className="sr-only">
              Buscar entradas por título ou conteúdo
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
              aria-hidden="true"
            />
            <input
              id="timeline-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar na linha do tempo..."
              className="w-full h-9 rounded-md border border-hairline bg-canvas pl-9 pr-3 text-sm text-ink placeholder:text-ink-faint hover:border-ink-faint focus:border-primary transition-colors"
            />
          </div>

          <div
            role="group"
            aria-label="Filtrar entradas por tipo"
            className="flex flex-wrap items-center gap-1.5"
          >
            {TYPE_FILTERS.map((item) => {
              const active = typeFilter === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setTypeFilter(item.value)}
                  aria-pressed={active}
                  className={`h-8 rounded-full px-3 text-xs font-medium transition-colors whitespace-nowrap ${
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

      {/* Lista cronológica */}
      <section aria-label="Entradas da linha do tempo">
        {entries.length === 0 ? (
          <div className="rounded-lg border border-dashed border-hairline bg-canvas p-10 text-center">
            <Clock className="mx-auto h-6 w-6 text-ink-faint mb-2.5" aria-hidden="true" />
            <p className="text-sm font-medium text-ink">Nenhuma entrada registrada ainda.</p>
            <p className="text-sm text-ink-muted mt-1">
              Use o formulário acima para anotar atualizações, bugs encontrados ou decisões de arquitetura.
            </p>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="rounded-lg border border-dashed border-hairline bg-canvas p-8 text-center">
            <p className="text-sm font-medium text-ink">Nenhuma entrada corresponde a essa busca ou filtro.</p>
            <button
              type="button"
              onClick={() => {
                setTypeFilter('all');
                setSearch('');
              }}
              className="mt-2.5 text-sm font-medium text-primary-deep hover:underline"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <ol className="space-y-3">
            {filteredEntries.map((entry) => {
              const meta = ENTRY_TYPE_META[entry.type] || ENTRY_TYPE_META.note;
              return (
                <li
                  key={entry.id}
                  className="rounded-lg border border-hairline bg-canvas p-4 sm:p-5 transition-colors hover:border-ink-faint"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5 mb-2">
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                        <time className="type-caption text-ink-faint tabular-nums">
                          {formatDateTime(entry.created_at)}
                        </time>
                      </div>

                      <h3 className="text-base font-semibold text-ink break-words">{entry.title}</h3>

                      {entry.content && (
                        <p className="mt-1.5 text-sm text-ink-muted whitespace-pre-wrap break-words leading-relaxed">
                          {entry.content}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label={`Excluir entrada ${entry.title}`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-faint hover:bg-accent-pink/25 hover:text-[#8f1d1d] transition-colors"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
