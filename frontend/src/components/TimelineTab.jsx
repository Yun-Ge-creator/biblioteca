import { useState } from 'react';
import { Clock, Plus, Trash2 } from 'lucide-react';
import { ENTRY_TYPE_META, formatDateTime } from '../utils/format.js';

export function TimelineTab({ entries, onCreateEntry, onDeleteEntry }) {
  const [type, setType] = useState('update');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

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
      <section aria-labelledby="timeline-form-heading" className="rounded-md bg-canvas p-5 sm:p-6 shadow-subtle">
        <div className="mb-4">
          <p className="type-caption-mono uppercase tracking-wider text-mute">Novo registro</p>
          <h2 id="timeline-form-heading" className="text-base font-medium text-ink mt-0.5">
            Adicionar à linha do tempo
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-3">
              <label htmlFor="entry-type" className="block text-xs font-medium text-body mb-1.5">
                Tipo
              </label>
              <select
                id="entry-type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full h-10 rounded-sm border border-hairline bg-canvas px-3 text-sm text-ink focus:border-ink transition-colors"
              >
                <option value="update">Atualização</option>
                <option value="bug">Bug</option>
                <option value="decision">Decisão</option>
                <option value="note">Nota</option>
              </select>
            </div>

            <div className="sm:col-span-9">
              <label htmlFor="entry-title" className="block text-xs font-medium text-body mb-1.5">
                Título <span className="text-error">*</span>
              </label>
              <input
                id="entry-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Troquei o driver do SQLite para node:sqlite nativo"
                className="w-full h-10 rounded-sm border border-hairline bg-canvas px-3 text-sm text-ink placeholder:text-mute focus:border-ink transition-colors"
              />
            </div>
          </div>

          <div>
            <label htmlFor="entry-content" className="block text-xs font-medium text-body mb-1.5">
              Descrição / detalhes
            </label>
            <textarea
              id="entry-content"
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Contexto, aprendizados, links ou próximos passos..."
              className="w-full rounded-sm border border-hairline bg-canvas px-3 py-2.5 text-sm text-ink placeholder:text-mute focus:border-ink transition-colors resize-y"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-sm bg-error-soft px-3 py-2 text-sm text-error-deep">
              {error}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-primary px-4 text-sm font-medium text-on-primary hover:bg-ink/90 disabled:opacity-60 transition-colors"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Registrando...' : 'Registrar entrada'}
            </button>
          </div>
        </form>
      </section>

      {/* Lista cronológica */}
      <section aria-label="Entradas da linha do tempo">
        {entries.length === 0 ? (
          <div className="rounded-lg border border-dashed border-hairline bg-canvas-soft p-10 text-center">
            <Clock className="mx-auto h-6 w-6 text-mute mb-3" aria-hidden="true" />
            <p className="text-sm font-medium text-ink">Nenhuma entrada registrada ainda.</p>
            <p className="text-sm text-body mt-1">
              Use o formulário acima para anotar atualizações, bugs encontrados ou decisões de arquitetura.
            </p>
          </div>
        ) : (
          <ol className="space-y-3">
            {entries.map((entry) => {
              const meta = ENTRY_TYPE_META[entry.type] || ENTRY_TYPE_META.note;
              return (
                <li
                  key={entry.id}
                  className="rounded-md bg-canvas p-5 shadow-subtle transition-shadow hover:shadow-soft-stack"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5 mb-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                        <time className="type-caption-mono text-mute">
                          {formatDateTime(entry.created_at)}
                        </time>
                      </div>

                      <h3 className="text-base font-medium text-ink break-words">{entry.title}</h3>

                      {entry.content && (
                        <p className="mt-2 text-sm text-body whitespace-pre-wrap break-words leading-relaxed">
                          {entry.content}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label={`Excluir entrada ${entry.title}`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-transparent text-mute hover:border-error/25 hover:bg-error-soft hover:text-error-deep transition-colors"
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
