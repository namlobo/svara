import { CheckCircle2, Clock } from 'lucide-react';
import { StatusHistoryEntry } from '../types';

interface StatusTimelineProps {
  history: StatusHistoryEntry[];
}

export function StatusTimeline({ history }: StatusTimelineProps) {
  if (!history || history.length === 0) {
    return null;
  }

  return (
    <ol className="relative space-y-6 border-l-2 border-indigo-100 pl-6">
      {history.map((entry, idx) => {
        const isLatest = idx === history.length - 1;
        const isResolved = entry.status === 'Resolved';
        const formattedTime = new Date(entry.timestamp).toLocaleString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });

        return (
          <li key={`${entry.status}-${entry.timestamp}-${idx}`} className="relative">
            <span
              className={`absolute -left-[35px] flex h-6 w-6 items-center justify-center rounded-full border-2 bg-white ${
                isResolved || !isLatest
                  ? 'border-emerald-600 text-emerald-600'
                  : 'border-blue-600 text-blue-600'
              }`}
              aria-hidden="true"
            >
              {isResolved || !isLatest ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <Clock className="h-3.5 w-3.5" />
              )}
            </span>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">
                    {entry.status}
                  </span>
                  {isLatest && (
                    <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-900">
                      Current Stage
                    </span>
                  )}
                </div>
                <time className="text-xs font-medium text-slate-500">
                  {formattedTime}
                </time>
              </div>
              <p className="mt-1.5 text-sm text-slate-600">{entry.note}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
