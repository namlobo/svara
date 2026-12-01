import {
  CheckCircle2,
  ClipboardList,
  Clock,
  FileCheck2,
  Hourglass,
  TrendingUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { StatsCard } from '../components/StatsCard';
import { SeverityBadge, StatusBadge } from '../components/StatusBadge';
import { COMPLAINT_CATEGORIES } from '../lib/classification';
import {
  computeComplaintStats,
  getAllComplaintsSorted,
} from '../lib/complaints';

export function AdminDashboard() {
  const complaints = getAllComplaintsSorted();
  const stats = computeComplaintStats(complaints);
  const recent = complaints.slice(0, 5);

  const categoryEntries = COMPLAINT_CATEGORIES.map((cat) => ({
    label: cat,
    count: stats.byCategory[cat] || 0,
  }));

  const statusEntries = [
    { label: 'Submitted', count: stats.submitted, barClass: 'bg-indigo-700' },
    { label: 'Acknowledged', count: stats.acknowledged, barClass: 'bg-blue-600' },
    { label: 'In Progress', count: stats.inProgress, barClass: 'bg-amber-500' },
    { label: 'Resolved', count: stats.resolved, barClass: 'bg-emerald-600' },
  ];

  const severityEntries = [
    { label: 'High', count: stats.bySeverity.High, barClass: 'bg-red-600' },
    { label: 'Medium', count: stats.bySeverity.Medium, barClass: 'bg-amber-500' },
    { label: 'Low', count: stats.bySeverity.Low, barClass: 'bg-slate-500' },
  ];

  const maxCategoryCount = Math.max(1, ...categoryEntries.map((c) => c.count));
  const maxStatusCount = Math.max(1, ...statusEntries.map((s) => s.count));
  const maxSeverityCount = Math.max(1, ...severityEntries.map((s) => s.count));

  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Civic Admin Overview &amp; Analytics
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Live metrics computed directly from stored citizen complaints.
            </p>
          </div>
          <Link to="/admin/complaints" className="svara-btn-primary">
            <ClipboardList className="h-4 w-4" />
            Manage All Complaints
          </Link>
        </div>

        {/* Summary Stats */}
        <section aria-label="Overview statistics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <StatsCard
            label="Total Complaints"
            value={stats.total}
            icon={ClipboardList}
            tone="indigo"
          />
          <StatsCard
            label="Submitted"
            value={stats.submitted}
            icon={Hourglass}
            tone="indigo"
          />
          <StatsCard
            label="Acknowledged"
            value={stats.acknowledged}
            icon={FileCheck2}
            tone="blue"
          />
          <StatsCard
            label="In Progress"
            value={stats.inProgress}
            icon={Clock}
            tone="amber"
          />
          <StatsCard
            label="Resolved"
            value={stats.resolved}
            icon={CheckCircle2}
            tone="emerald"
          />
          <StatsCard
            label="Resolution Rate"
            value={`${stats.resolvedPercentage}%`}
            helper={`${stats.active} open`}
            icon={TrendingUp}
            tone="emerald"
          />
        </section>

        {/* Analytics Charts */}
        <section
          id="analytics"
          aria-label="Complaint distribution analytics"
          className="grid gap-6 lg:grid-cols-3"
        >
          {/* By Category */}
          <div className="svara-card p-6">
            <h2 className="text-base font-semibold text-slate-900">
              Complaints by Category
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Distribution across civic issue types
            </p>
            <div className="mt-5 space-y-3.5">
              {categoryEntries.map((item) => {
                const widthPct = Math.round((item.count / maxCategoryCount) * 100);
                return (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 truncate pr-2">
                        {item.label}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {item.count}
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-900 transition-all"
                        style={{ width: `${item.count === 0 ? 0 : Math.max(8, widthPct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* By Status */}
          <div className="svara-card p-6">
            <h2 className="text-base font-semibold text-slate-900">
              Complaints by Status
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Current workflow progression
            </p>
            <div className="mt-5 space-y-4">
              {statusEntries.map((item) => {
                const widthPct = Math.round((item.count / maxStatusCount) * 100);
                return (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{item.label}</span>
                      <span className="font-semibold text-slate-900">{item.count}</span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${item.barClass}`}
                        style={{ width: `${item.count === 0 ? 0 : Math.max(8, widthPct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* By Severity */}
          <div className="svara-card p-6">
            <h2 className="text-base font-semibold text-slate-900">
              Complaints by Severity
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Urgency breakdown across reports
            </p>
            <div className="mt-5 space-y-4">
              {severityEntries.map((item) => {
                const widthPct = Math.round((item.count / maxSeverityCount) * 100);
                return (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">
                        {item.label} Priority
                      </span>
                      <span className="font-semibold text-slate-900">{item.count}</span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${item.barClass}`}
                        style={{ width: `${item.count === 0 ? 0 : Math.max(8, widthPct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Recent Complaints */}
        <section className="svara-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Incoming Complaints
            </h2>
            <Link
              to="/admin/complaints"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              View all →
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {recent.map((c) => (
              <Link
                key={c.id}
                to={`/admin/complaints/${c.id}`}
                className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 transition hover:bg-slate-50"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-950">
                      {c.ticketId}
                    </span>
                    <span className="text-xs text-slate-500">• {c.category}</span>
                    <span className="text-xs text-slate-500">• by {c.ownerName}</span>
                  </div>
                  <p className="mt-1 truncate text-sm font-semibold text-slate-900">
                    {c.title}
                  </p>
                  <p className="truncate text-xs text-slate-500">{c.location}</p>
                </div>

                <div className="flex items-center gap-2">
                  <SeverityBadge severity={c.severity} />
                  <StatusBadge status={c.status} />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
