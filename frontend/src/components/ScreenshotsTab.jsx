import { useCallback, useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Maximize2, Trash2, Upload, X } from 'lucide-react';
import { getUploadUrl } from '../api/client.js';
import { formatDateTime } from '../utils/format.js';

const ACCEPTED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

export function ScreenshotsTab({ screenshots, onUploadScreenshot, onDeleteScreenshot }) {
  const [caption, setCaption] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [lightboxShot, setLightboxShot] = useState(null);
  const fileInputRef = useRef(null);

  const handleFiles = useCallback(
    async (fileList) => {
      const files = Array.from(fileList || []);
      if (files.length === 0) return;

      setError('');
      setUploading(true);
      try {
        for (const file of files) {
          if (!ACCEPTED_TYPES.has(file.type)) {
            throw new Error('Formato não suportado. Envie PNG, JPG, WEBP ou GIF.');
          }
          if (file.size > MAX_SIZE_BYTES) {
            throw new Error('A imagem ultrapassa o limite de 10 MB.');
          }
          const fallbackLabel =
            caption.trim() ||
            (file.name && file.name !== 'image.png'
              ? file.name.replace(/\.[^.]+$/, '')
              : `Print ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`);
          await onUploadScreenshot(file, fallbackLabel);
        }
        setCaption('');
      } catch (err) {
        setError(err.message || 'Erro ao enviar imagem.');
      } finally {
        setUploading(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    },
    [caption, onUploadScreenshot]
  );

  // Suporte nativo a Ctrl+V (colar print direto da área de transferência)
  useEffect(() => {
    const handlePaste = (event) => {
      const items = event.clipboardData?.items;
      if (!items) return;

      const imageFiles = [];
      for (const item of items) {
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) imageFiles.push(file);
        }
      }

      if (imageFiles.length > 0) {
        event.preventDefault();
        handleFiles(imageFiles);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handleFiles]);

  // Fechar lightbox com Escape
  useEffect(() => {
    if (!lightboxShot) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setLightboxShot(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxShot]);

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer?.files?.length) {
      handleFiles(event.dataTransfer.files);
    }
  };

  const countLabel =
    screenshots.length === 1 ? '1 print salvo' : `${screenshots.length} prints salvos`;

  return (
    <div className="space-y-6">
      {/* Área de upload com clique, drag & drop e Ctrl+V */}
      <section
        aria-labelledby="upload-section-heading"
        className="rounded-lg border border-hairline bg-canvas p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="type-caption font-medium text-ink-muted">Galeria local</p>
            <h2 id="upload-section-heading" className="type-heading-sm text-ink">
              Adicionar capturas de tela
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary-deep tabular-nums whitespace-nowrap">
              {countLabel}
            </span>
            <span className="type-caption rounded-md bg-surface-1 px-2.5 py-1 text-ink-muted whitespace-nowrap">
              PNG · JPG · WEBP · GIF (até 10 MB)
            </span>
          </div>
        </div>

        <div>
          <label htmlFor="screenshot-caption" className="block text-xs font-medium text-ink-muted mb-1.5">
            Título ou legenda (opcional — aplicado ao próximo envio ou Ctrl+V)
          </label>
          <input
            id="screenshot-caption"
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Ex.: Protótipo v2 do dashboard"
            className="w-full h-9 rounded-md border border-hairline bg-canvas px-3 text-sm text-ink placeholder:text-ink-faint hover:border-ink-faint focus:border-primary transition-colors"
          />
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`rounded-lg border border-dashed p-6 sm:p-7 text-center transition-colors ${
            isDragging
              ? 'border-primary bg-primary-soft/30'
              : 'border-hairline bg-surface-1/35 hover:border-ink-faint'
          }`}
        >
          <input
            ref={fileInputRef}
            id="screenshot-file-input"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            multiple
            onChange={(e) => handleFiles(e.target.files)}
            className="sr-only"
          />

          <Upload className="mx-auto h-6 w-6 text-ink-muted mb-2" aria-hidden="true" />
          <p className="text-sm font-medium text-ink">
            {uploading ? 'Enviando imagem...' : 'Arraste imagens aqui ou cole com Ctrl+V'}
          </p>
          <p className="text-xs text-ink-muted mt-1 mb-4">
            Você pode colar qualquer print direto da área de transferência nesta aba.
          </p>

          <label
            htmlFor="screenshot-file-input"
            className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-ink px-4 text-sm font-medium text-canvas hover:bg-ink-soft transition-colors"
          >
            Selecionar arquivo
          </label>
        </div>

        {error && (
          <p role="alert" className="rounded-md bg-accent-pink/30 px-3 py-2 text-sm text-[#8f1d1d]">
            {error}
          </p>
        )}
      </section>

      {/* Grid de prints */}
      <section aria-label="Prints salvos">
        {screenshots.length === 0 ? (
          <div className="rounded-lg border border-dashed border-hairline bg-canvas p-10 text-center">
            <ImageIcon className="mx-auto h-6 w-6 text-ink-faint mb-2.5" aria-hidden="true" />
            <p className="text-sm font-medium text-ink">Nenhum print salvo neste projeto.</p>
            <p className="text-sm text-ink-muted mt-1">
              Tire um print da tela e pressione{' '}
              <kbd className="font-mono text-xs px-1.5 py-0.5 rounded-xs bg-surface-1 text-ink-soft">
                Ctrl+V
              </kbd>{' '}
              para guardar aqui.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {screenshots.map((shot) => {
              const imageUrl = getUploadUrl(shot.file_path);
              const altText = shot.title
                ? `Captura de tela: ${shot.title}`
                : 'Captura de tela do projeto';

              return (
                <article
                  key={shot.id}
                  className="group overflow-hidden rounded-lg border border-hairline bg-canvas transition-colors hover:border-ink-faint flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxShot(shot)}
                    aria-label={`Abrir imagem ${shot.title || 'sem título'} em tela cheia`}
                    className="relative aspect-video w-full overflow-hidden bg-surface-1/60 border-b border-hairline/70 text-left"
                  >
                    <img
                      src={imageUrl}
                      alt={altText}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute right-2.5 bottom-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-ink/80 text-canvas opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                    </span>
                  </button>

                  <div className="flex items-center justify-between gap-2 p-3.5">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-medium text-ink truncate" title={shot.title}>
                        {shot.title || 'Captura sem título'}
                      </h3>
                      <time className="type-caption text-ink-faint block mt-0.5 tabular-nums">
                        {formatDateTime(shot.created_at)}
                      </time>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteScreenshot(shot.id)}
                      aria-label={`Excluir print ${shot.title || 'sem título'}`}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-faint hover:bg-accent-pink/25 hover:text-[#8f1d1d] transition-colors"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Lightbox em tela cheia com título, data e fechamento por Escape */}
      {lightboxShot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8">
          <button
            type="button"
            aria-label="Fechar visualização em tela cheia"
            onClick={() => setLightboxShot(null)}
            className="fixed inset-0 bg-ink/75 backdrop-blur-[2px] cursor-default"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="lightbox-title"
            className="relative z-10 flex max-h-[90vh] max-w-5xl flex-col overflow-hidden rounded-lg border border-hairline bg-canvas shadow-modal"
          >
            <div className="flex items-center justify-between gap-4 border-b border-hairline px-5 py-3.5">
              <div className="min-w-0">
                <h2 id="lightbox-title" className="text-sm font-semibold text-ink truncate">
                  {lightboxShot.title || 'Captura sem título'}
                </h2>
                <p className="type-caption text-ink-muted tabular-nums">
                  {formatDateTime(lightboxShot.created_at)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline-block type-caption text-ink-faint">
                  Esc para fechar
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxShot(null)}
                  aria-label="Fechar lightbox"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-hairline bg-canvas text-ink-muted hover:bg-surface-1 hover:text-ink transition-colors"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="overflow-auto bg-surface-1/50 p-4 flex items-center justify-center">
              <img
                src={getUploadUrl(lightboxShot.file_path)}
                alt={
                  lightboxShot.title
                    ? `Visualização ampliada: ${lightboxShot.title}`
                    : 'Visualização ampliada do print'
                }
                className="max-h-[74vh] w-auto max-w-full rounded-md object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
