import { Calendar, ChevronRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Complaint } from '../types';
import { SeverityBadge, StatusBadge } from './StatusBadge';

interface ComplaintCardProps {
  complaint: Complaint;
  to?: string;
}

export function ComplaintCard({ complaint, to }: ComplaintCardProps) {
  const target = to || `/complaints/${complaint.id}`;
  const formattedDate = new Date(complaint.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <Link
      to={target}
      className="svara-card group block p-5 transition hover:border-indigo-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-600"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-indigo-50 px-2.5 py-1 font-mono text-xs font-semibold text-indigo-950">
            {complaint.ticketId}
          </span>
          <span className="text-xs font-medium text-slate-500">
            {complaint.category}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SeverityBadge severity={complaint.severity} />
          <StatusBadge status={complaint.status} />
        </div>
      </div>

      <h3 className="mt-3 text-base font-semibold text-slate-900 group-hover:text-blue-700">
        {complaint.title}
      </h3>
      <p className="mt-1 line-clamp-2 text-sm text-slate-600">
        {complaint.description}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            {complaint.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            {formattedDate}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform">
          View details
          <ChevronRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
