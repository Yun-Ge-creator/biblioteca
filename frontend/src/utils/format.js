/**
 * Utilitários de formatação e metadados visuais mapeados para os tokens do DESIGN.md (Amie).
 * Cores pastel (mint, sky, purple, warning/salmon) são usadas apenas nos blocos de conteúdo
 * do produto, mantendo o chrome da aplicação neutro em preto/cinza sobre branco puro.
 */

export const STATUS_META = {
  active: {
    label: 'Ativo',
    badgeClass: 'bg-event-mint text-ink-soft',
    dotClass: 'bg-event-success'
  },
  paused: {
    label: 'Pausado',
    badgeClass: 'bg-event-warning/15 text-[#9a3d00]',
    dotClass: 'bg-event-warning'
  },
  done: {
    label: 'Concluído',
    badgeClass: 'bg-primary-soft text-primary-deep',
    dotClass: 'bg-primary'
  }
};

export const ENTRY_TYPE_META = {
  update: {
    label: 'Atualização',
    badgeClass: 'bg-primary-soft text-primary-deep'
  },
  bug: {
    label: 'Bug',
    badgeClass: 'bg-accent-pink/35 text-[#8f1d1d]'
  },
  decision: {
    label: 'Decisão',
    badgeClass: 'bg-event-purple/15 text-[#6622b8]'
  },
  note: {
    label: 'Nota',
    badgeClass: 'bg-surface-1 text-ink-soft'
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

function parseSqliteDate(sqliteDateStr) {
  if (!sqliteDateStr) return null;
  const normalized = sqliteDateStr.includes('T')
    ? sqliteDateStr
    : `${sqliteDateStr.replace(' ', 'T')}Z`;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTime(sqliteDateStr) {
  const date = parseSqliteDate(sqliteDateStr);
  if (!date) return sqliteDateStr || '';

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
}

/**
 * Formata data/hora relativa amigável em português (ex.: "agora há pouco", "há 15 min", "há 2 dias").
 */
export function formatRelativeTime(sqliteDateStr) {
  const date = parseSqliteDate(sqliteDateStr);
  if (!date) return '';

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return 'agora há pouco';

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `há ${diffMinutes} min`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `há ${diffHours} h`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'ontem';
  if (diffDays < 30) return `há ${diffDays} dias`;

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return diffMonths === 1 ? 'há 1 mês' : `há ${diffMonths} meses`;

  const diffYears = Math.floor(diffMonths / 12);
  return diffYears === 1 ? 'há 1 ano' : `há ${diffYears} anos`;
}
