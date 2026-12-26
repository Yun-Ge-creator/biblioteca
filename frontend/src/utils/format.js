/**
 * Utilitários de formatação e metadados visuais mapeados para os tokens do DESIGN.md.
 */

export const STATUS_META = {
  active: {
    label: 'Ativo',
    badgeClass: 'bg-cyan-soft/75 text-[#0d6e5a] border border-cyan-deep/25',
    dotClass: 'bg-cyan-deep'
  },
  paused: {
    label: 'Pausado',
    badgeClass: 'bg-warning-soft text-warning-deep border border-warning/30',
    dotClass: 'bg-warning'
  },
  done: {
    label: 'Concluído',
    badgeClass: 'bg-link-soft text-link-deep border border-link/25',
    dotClass: 'bg-link'
  }
};

export const ENTRY_TYPE_META = {
  update: {
    label: 'Atualização',
    badgeClass: 'bg-link-soft text-link-deep border border-link/25'
  },
  bug: {
    label: 'Bug',
    badgeClass: 'bg-error-soft text-error-deep border border-error/25'
  },
  decision: {
    label: 'Decisão',
    badgeClass: 'bg-violet-soft text-violet-deep border border-violet/25'
  },
  note: {
    label: 'Nota',
    badgeClass: 'bg-canvas-soft-2 text-body border border-hairline'
  }
};

export function parseTags(rawTags) {
  if (!rawTags) return [];
  const seen = new Set();
  return rawTags
    .split(',')
    .map((tag) => tag.trim())
    .filter((tag) => {
      if (!tag) return false;
      const key = tag.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

export function formatDateTime(sqliteDateStr) {
  if (!sqliteDateStr) return '';
  // SQLite datetime('now') retorna "YYYY-MM-DD HH:MM:SS" em UTC.
  const normalized = sqliteDateStr.includes('T')
    ? sqliteDateStr
    : `${sqliteDateStr.replace(' ', 'T')}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return sqliteDateStr;

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}
