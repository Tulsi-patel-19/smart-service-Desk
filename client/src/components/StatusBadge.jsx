import {
  getPriorityLabel,
  getStatusLabel,
  PRIORITY_STYLES,
  STATUS_STYLES,
} from '../utils/constants';
import { classNames } from '../utils/formatters';

export function StatusBadge({ status, size = 'sm' }) {
  const key = String(status || '').toLowerCase();
  const style = STATUS_STYLES[key] || STATUS_STYLES.open;

  return (
    <span
      className={classNames(
        'inline-flex items-center gap-1.5 rounded-full font-medium ring-1 ring-inset whitespace-nowrap',
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs',
        style.badge
      )}
    >
      <span className={classNames('h-1.5 w-1.5 rounded-full', style.dot)} aria-hidden="true" />
      {getStatusLabel(status)}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const key = String(priority || '').toLowerCase();
  const style = PRIORITY_STYLES[key] || PRIORITY_STYLES.medium;

  return (
    <span
      className={classNames(
        'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap',
        style.badge
      )}
    >
      <span className="inline-flex items-end gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((level) => (
          <span
            key={level}
            className={classNames(
              'w-0.5 rounded-full',
              level === 1 && 'h-1.5',
              level === 2 && 'h-2',
              level === 3 && 'h-2.5',
              level <= style.bars ? style.barColor : 'bg-current opacity-20'
            )}
          />
        ))}
      </span>
      {getPriorityLabel(priority)}
    </span>
  );
}
