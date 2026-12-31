import { PRIORITY_STYLES, STATUS_STYLES } from '../utils/constants';
import { classNames } from '../utils/formatters';

export function StatusBadge({ status, size = 'sm' }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Open;

  return (
    <span
      className={classNames(
        'inline-flex items-center gap-1.5 rounded-full font-medium ring-1 ring-inset whitespace-nowrap',
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs',
        style.badge
      )}
    >
      <span className={classNames('h-1.5 w-1.5 rounded-full', style.dot)} aria-hidden="true" />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;

  return (
    <span
      className={classNames(
        'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap',
        style.badge
      )}
    >
      <span className="inline-flex items-end gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4].map((level) => (
          <span
            key={level}
            className={classNames(
              'w-0.5 rounded-full',
              level === 1 && 'h-1.5',
              level === 2 && 'h-2',
              level === 3 && 'h-2.5',
              level === 4 && 'h-3',
              level <= style.bars ? style.barColor : 'bg-current opacity-20'
            )}
          />
        ))}
      </span>
      {priority}
    </span>
  );
}
