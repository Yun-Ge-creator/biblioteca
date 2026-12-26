import { STATUS_META } from '../utils/format.js';

export function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.active;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${meta.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
