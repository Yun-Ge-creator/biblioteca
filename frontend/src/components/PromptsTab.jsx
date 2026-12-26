import { useState } from 'react';
import { Check, Copy, Pencil, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { formatDateTime } from '../utils/format.js';

export function PromptsTab({ prompts, onCreatePrompt, onUpdatePrompt, onDeletePrompt }) {
  const [title, setTitle] = useState('');
  const [goal, setGoal] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);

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
      <section aria-labelledby="prompt-form-heading" className="rounded-md bg-canvas p-5 sm:p-6 shadow-subtle">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <p className="type-caption-mono uppercase tracking-wider text-mute">
              {editingId ? 'Editando prompt' : 'Cofre de prompts'}
            </p>
            <h2 id="prompt-form-heading" className="text-base font-medium text-ink mt-0.5">
              {editingId ? 'Atualizar prompt salvo' : 'Guardar novo prompt'}
            </h2>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex h-8 items-center gap-1 rounded-sm border border-hairline bg-canvas px-2.5 text-xs font-medium text-body hover:bg-canvas-soft-2 hover:text-ink transition-colors"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Cancelar edição
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="prompt-title" className="block text-xs font-medium text-body mb-1.5">
                Título <span className="text-error">*</span>
              </label>
              <input
                id="prompt-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Refatoração de componentes React"
                className="w-full h-10 rounded-sm border border-hairline bg-canvas px-3 text-sm text-ink placeholder:text-mute focus:border-ink transition-colors"
              />
            </div>

            <div>
              <label htmlFor="prompt-goal" className="block text-xs font-medium text-body mb-1.5">
                Objetivo
              </label>
              <input
                id="prompt-goal"
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="Ex.: Garantir acessibilidade e limpar duplicação"
                className="w-full h-10 rounded-sm border border-hairline bg-canvas px-3 text-sm text-ink placeholder:text-mute focus:border-ink transition-colors"
              />
            </div>
          </div>

          <div>
            <label htmlFor="prompt-content" className="block text-xs font-medium text-body mb-1.5">
              Texto do prompt <span className="text-error">*</span>
            </label>
            <textarea
              id="prompt-content"
              rows={5}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Cole aqui o prompt exato que gerou bons resultados..."
              className="w-full rounded-sm border border-hairline bg-canvas-soft px-3.5 py-3 type-code text-ink placeholder:text-mute focus:border-ink focus:bg-canvas transition-colors resize-y"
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
              {submitting ? 'Salvando...' : editingId ? 'Salvar alterações' : 'Salvar prompt'}
            </button>
          </div>
        </form>
      </section>

      {/* Lista de prompts */}
      <section aria-label="Prompts salvos">
        {prompts.length === 0 ? (
          <div className="rounded-lg border border-dashed border-hairline bg-canvas-soft p-10 text-center">
            <Sparkles className="mx-auto h-6 w-6 text-mute mb-3" aria-hidden="true" />
            <p className="text-sm font-medium text-ink">Nenhum prompt guardado ainda.</p>
            <p className="text-sm text-body mt-1">
              Salve seus melhores prompts de arquitetura, debug ou UI para copiar com 1 clique depois.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {prompts.map((prompt) => {
              const isCopied = copiedId === prompt.id;
              return (
                <article
                  key={prompt.id}
                  className="rounded-md bg-canvas p-5 shadow-subtle transition-shadow hover:shadow-soft-stack"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-medium text-ink break-words">{prompt.title}</h3>
                      {prompt.goal && (
                        <p className="text-sm text-body mt-0.5 break-words">{prompt.goal}</p>
                      )}
                      <time className="type-caption-mono text-mute block mt-1">
                        {formatDateTime(prompt.created_at)}
                      </time>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopy(prompt)}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-sm px-3 text-xs font-medium transition-colors ${
                          isCopied
                            ? 'bg-cyan-soft/80 text-[#0d6e5a] border border-cyan-deep/30'
                            : 'bg-primary text-on-primary hover:bg-ink/90'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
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
                        className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-hairline bg-canvas text-body hover:bg-canvas-soft-2 hover:text-ink transition-colors"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeletePrompt(prompt.id)}
                        aria-label={`Excluir prompt ${prompt.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-hairline bg-canvas text-mute hover:border-error/25 hover:bg-error-soft hover:text-error-deep transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Bloco monoespaçado inspirado no code-editor-mockup do DESIGN.md */}
                  <pre className="rounded-md bg-primary text-on-primary p-4 type-code whitespace-pre-wrap break-words overflow-x-auto max-h-72 overflow-y-auto">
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
