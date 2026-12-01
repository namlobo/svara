import { ComplaintSeverity, ComplaintStatus } from '../types';

export function StatusBadge({ status }: { status: ComplaintStatus }) {
  const styles: Record<ComplaintStatus, string> = {
    Submitted: 'border-indigo-200 bg-indigo-50 text-indigo-900',
    Acknowledged: 'border-blue-200 bg-blue-50 text-blue-800',
    'In Progress': 'border-amber-200 bg-amber-50 text-amber-800',
    Resolved: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        styles[status] || styles.Submitted
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === 'Resolved'
            ? 'bg-emerald-600'
            : status === 'In Progress'
              ? 'bg-amber-600'
              : status === 'Acknowledged'
                ? 'bg-blue-600'
                : 'bg-indigo-700'
        }`}
      />
      {status}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: ComplaintSeverity }) {
  const styles: Record<ComplaintSeverity, string> = {
    High: 'border-red-200 bg-red-50 text-red-700',
    Medium: 'border-amber-200 bg-amber-50 text-amber-800',
    Low: 'border-slate-200 bg-slate-100 text-slate-700',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        styles[severity] || styles.Low
      }`}
    >
      {severity} Priority
    </span>
  );
}
