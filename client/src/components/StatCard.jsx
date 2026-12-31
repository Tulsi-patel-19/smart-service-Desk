import { Icon } from './Icons';
import { classNames } from '../utils/formatters';

const ACCENT_STYLES = {
  indigo: 'bg-indigo-50 text-indigo-600 ring-indigo-100',
  sky: 'bg-sky-50 text-sky-600 ring-sky-100',
  amber: 'bg-amber-50 text-amber-600 ring-amber-100',
  emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  rose: 'bg-rose-50 text-rose-600 ring-rose-100',
};

export function StatCard({ label, value, helper, trend, icon, accent = 'indigo' }) {
  return (
    <div className="group rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all hover:border-slate-300 hover:shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
        </div>
        <div
          className={classNames(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1',
            ACCENT_STYLES[accent] || ACCENT_STYLES.indigo
          )}
        >
          <Icon name={icon} className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs">
        {trend ? (
          <span
            className={classNames(
              'inline-flex items-center rounded-md px-1.5 py-0.5 font-medium',
              trend.positive
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-amber-50 text-amber-700'
            )}
          >
            {trend.label}
          </span>
        ) : null}
        <span className="truncate text-slate-500">{helper}</span>
      </div>
    </div>
  );
}
