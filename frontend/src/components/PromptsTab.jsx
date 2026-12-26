import { useMemo, useState } from 'react';
import { Check, Copy, Pencil, Plus, Search, Sparkles, Trash2, X } from 'lucide-react';
import { formatDateTime } from '../utils/format.js';

export function PromptsTab({ prompts, onCreatePrompt, onUpdatePrompt, onDeletePrompt }) {
  const [title, setTitle] = useState('');
  const [goal, setGoal] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  // Busca v0.2 por título, objetivo ou conteúdo
  const [search, setSearch] = useState('');

  const filteredPrompts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return prompts;
    return prompts.filter((prompt) => {
      const haystack = `${prompt.title} ${prompt.goal} ${prompt.content}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [prompts, search]);

  const resetForm = () => {
    setTitle('');
    setGoal('');
    setContent('');
    setEditingId(null);
    setError('');
  };

  const handleStartEdit = (prompt) => {
    setEditingId(prompt.id);
    setTitle(prompt.title || '');
    setGoal(prompt.goal || '');
    setContent(prompt.content || '');
    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('Preencha o título e o texto do prompt.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const payload = {
        title: title.trim(),
        goal: goal.trim(),
        content: content.trim()
      };

      if (editingId) {
        await onUpdatePrompt(editingId, payload);
      } else {
        await onCreatePrompt(payload);
      }
      resetForm();
    } catch (err) {
      setError(err.message || 'Erro ao salvar prompt.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async (prompt) => {
    try {
      await navigator.clipboard.writeText(prompt.content);
      setCopiedId(prompt.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === prompt.id ? null : current));
      }, 1800);
    } catch {
      setError('Não foi possível copiar para a área de transferência.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Formulário de criação / edição */}
      <section
        aria-labelledby="prompt-form-heading"
        className="rounded-lg border border-hairline bg-canvas p-5"
      >
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <p className="type-caption font-medium text-ink-muted">
              {editingId ? 'Editando prompt' : 'Cofre de prompts'}
            </p>
            <h2 id="prompt-form-heading" className="type-heading-sm text-ink">
              {editingId ? 'Atualizar prompt salvo' : 'Guardar novo prompt'}
            </h2>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-hairline bg-canvas px-2.5 text-xs font-medium text-ink-muted hover:bg-surface-1 hover:text-ink transition-colors"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Cancelar edição
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="prompt-title" className="block text-xs font-medium text-ink-muted mb-1.5">
                Título <span className="text-event-warning">*</span>
              </label>
              <input
                id="prompt-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Refatoração de componentes React"
                className="w-full h-9 rounded-md border border-hairline bg-canvas px-3 text-sm text-ink placeholder:text-ink-faint hover:border-ink-faint focus:border-primary transition-colors"
              />
            </div>

            <div>
              <label htmlFor="prompt-goal" className="block text-xs font-medium text-ink-muted mb-1.5">
                Objetivo
              </label>
              <input
                id="prompt-goal"
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="Ex.: Garantir acessibilidade e limpar duplicação"
                className="w-full h-9 rounded-md border border-hairline bg-canvas px-3 text-sm text-ink placeholder:text-ink-faint hover:border-ink-faint focus:border-primary transition-colors"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prompt-content" className="block text-xs font-medium text-ink-muted mb-1.5">
              Texto do prompt <span className="text-event-warning">*</span>
            </label>
            <textarea
              id="prompt-content"
              rows={5}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Cole aqui o prompt exato que gerou bons resultados..."
              className="w-full rounded-md border border-hairline bg-surface-1/35 px-3.5 py-3 type-code text-ink placeholder:text-ink-faint hover:border-ink-faint focus:border-primary focus:bg-canvas transition-colors resize-y"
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
              {submitting ? 'Salvando...' : editingId ? 'Salvar alterações' : 'Salvar prompt'}
            </button>
          </div>
        </form>
      </section>

      {/* Busca no cofre de prompts */}
      {prompts.length > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="prompts-search" className="sr-only">
              Buscar prompts por título, objetivo ou conteúdo
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
              aria-hidden="true"
            />
            <input
              id="prompts-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por título, objetivo ou conteúdo..."
              className="w-full h-9 rounded-md border border-hairline bg-canvas pl-9 pr-3 text-sm text-ink placeholder:text-ink-faint hover:border-ink-faint focus:border-primary transition-colors"
            />
          </div>

          <span className="type-caption text-ink-muted tabular-nums">
            {filteredPrompts.length} de {prompts.length}{' '}
            {prompts.length === 1 ? 'prompt' : 'prompts'}
          </span>
        </div>
      )}

      {/* Lista de prompts */}
      <section aria-label="Prompts salvos">
        {prompts.length === 0 ? (
          <div className="rounded-lg border border-dashed border-hairline bg-canvas p-10 text-center">
            <Sparkles className="mx-auto h-6 w-6 text-ink-faint mb-2.5" aria-hidden="true" />
            <p className="text-sm font-medium text-ink">Nenhum prompt guardado ainda.</p>
            <p className="text-sm text-ink-muted mt-1">
              Salve seus melhores prompts de arquitetura, debug ou UI para copiar com 1 clique depois.
            </p>
          </div>
        ) : filteredPrompts.length === 0 ? (
          <div className="rounded-lg border border-dashed border-hairline bg-canvas p-8 text-center">
            <p className="text-sm font-medium text-ink">Nenhum prompt encontrado para essa busca.</p>
            <button
              type="button"
              onClick={() => setSearch('')}
              className="mt-2.5 text-sm font-medium text-primary-deep hover:underline"
            >
              Limpar busca
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPrompts.map((prompt) => {
              const isCopied = copiedId === prompt.id;
              return (
                <article
                  key={prompt.id}
                  className="rounded-lg border border-hairline bg-canvas p-5 transition-colors hover:border-ink-faint"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-semibold text-ink break-words">{prompt.title}</h3>
                      {prompt.goal && (
                        <p className="text-sm text-ink-muted mt-0.5 break-words">{prompt.goal}</p>
                      )}
                      <time className="type-caption text-ink-faint block mt-1 tabular-nums">
                        {formatDateTime(prompt.created_at)}
                      </time>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopy(prompt)}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                          isCopied
                            ? 'bg-event-mint text-[#0c6b2c]'
                            : 'bg-ink text-canvas hover:bg-ink-soft'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-event-success" aria-hidden="true" />
                            Copiado!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            Copiar
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStartEdit(prompt)}
                        aria-label={`Editar prompt ${prompt.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-hairline bg-canvas text-ink-muted hover:bg-surface-1 hover:text-ink transition-colors"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeletePrompt(prompt.id)}
                        aria-label={`Excluir prompt ${prompt.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-hairline bg-canvas text-ink-faint hover:border-accent-pink hover:bg-accent-pink/25 hover:text-[#8f1d1d] transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <pre className="rounded-md border border-hairline/70 bg-surface-1/50 text-ink-soft p-4 type-code whitespace-pre-wrap break-words overflow-x-auto max-h-72 overflow-y-auto">
                    <code>{prompt.content}</code>
                  </pre>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
