import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const INITIAL_FORM = {
  name: '',
  description: '',
  status: 'active',
  tags: '',
  local_path: ''
};

export function ProjectModal({ isOpen, mode = 'create', initialData = null, onClose, onSubmit }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (mode === 'edit' && initialData) {
      setForm({
        name: initialData.name || '',
        description: initialData.description || '',
        status: initialData.status || 'active',
        tags: initialData.tags || '',
        local_path: initialData.local_path || ''
      });
    } else {
      setForm(INITIAL_FORM);
    }
    setError('');
  }, [isOpen, mode, initialData]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setError('Informe um nome para o projeto.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onSubmit({
        name: form.name.trim(),
        description: form.description.trim(),
        status: form.status,
        tags: form.tags.trim(),
        local_path: form.local_path.trim()
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Não foi possível salvar o projeto.');
    } finally {
      setSubmitting(false);
    }
  };

  const titleId = 'project-modal-title';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Fechar janela"
        onClick={onClose}
        className="fixed inset-0 bg-ink/35 backdrop-blur-[1px] cursor-default"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 w-full max-w-lg rounded-lg border border-hairline bg-canvas p-6 shadow-modal"
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="type-caption font-medium text-ink-muted mb-0.5">
              {mode === 'edit' ? 'Editar projeto' : 'Novo projeto'}
            </p>
            <h2 id={titleId} className="type-heading-md text-ink">
              {mode === 'edit' ? 'Atualizar informações' : 'Registrar na Biblioteca'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-canvas text-ink-muted hover:bg-surface-1 hover:text-ink transition-colors shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="project-name" className="block text-sm font-medium text-ink mb-1.5">
              Nome do projeto <span className="text-event-warning">*</span>
            </label>
            <input
              id="project-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Ex.: Assistente de Finanças Local"
              className="w-full h-9 rounded-md border border-hairline bg-canvas px-3 text-sm text-ink placeholder:text-ink-faint hover:border-ink-faint focus:border-primary transition-colors"
            />
          </div>

          <div>
            <label htmlFor="project-description" className="block text-sm font-medium text-ink mb-1.5">
              Descrição curta
            </label>
            <textarea
              id="project-description"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Qual problema esse projeto resolve ou qual experimento você está testando?"
              className="w-full rounded-md border border-hairline bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-faint hover:border-ink-faint focus:border-primary transition-colors resize-y"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="project-status" className="block text-sm font-medium text-ink mb-1.5">
                Status
              </label>
              <select
                id="project-status"
                value={form.status}
                onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                className="w-full h-9 rounded-md border border-hairline bg-canvas px-3 text-sm text-ink hover:border-ink-faint focus:border-primary transition-colors"
              >
                <option value="active">Ativo</option>
                <option value="paused">Pausado</option>
                <option value="done">Concluído</option>
              </select>
            </div>

            <div>
              <label htmlFor="project-tags" className="block text-sm font-medium text-ink mb-1.5">
                Tags (separadas por vírgula)
              </label>
              <input
                id="project-tags"
                type="text"
                value={form.tags}
                onChange={(e) => setForm((prev) => ({ ...prev, tags: e.target.value }))}
                placeholder="react, sqlite, ia"
                className="w-full h-9 rounded-md border border-hairline bg-canvas px-3 text-sm text-ink placeholder:text-ink-faint hover:border-ink-faint focus:border-primary transition-colors"
              />
            </div>
          </div>

          <div>
            <label htmlFor="project-local-path" className="block text-sm font-medium text-ink mb-1.5">
              Caminho da pasta local (opcional)
            </label>
            <input
              id="project-local-path"
              type="text"
              value={form.local_path}
              onChange={(e) => setForm((prev) => ({ ...prev, local_path: e.target.value }))}
              placeholder="C:\Projetos\meu-experimento"
              className="w-full h-9 rounded-md border border-hairline bg-canvas px-3 font-mono text-[13px] text-ink placeholder:text-ink-faint hover:border-ink-faint focus:border-primary transition-colors"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-md bg-accent-pink/30 px-3 py-2 text-sm text-[#8f1d1d]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-hairline">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 items-center justify-center rounded-md border border-hairline bg-canvas px-4 text-sm font-medium text-ink hover:bg-surface-1 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-9 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-canvas hover:bg-[#0d96e6] disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Salvando...' : mode === 'edit' ? 'Salvar alterações' : 'Criar projeto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
