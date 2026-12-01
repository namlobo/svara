import {
  CheckCircle2,
  Clock,
  FileText,
  Keyboard,
  Mic,
  Search,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { ComplaintCard } from '../components/ComplaintCard';
import { EmptyState } from '../components/EmptyState';
import { StatsCard } from '../components/StatsCard';
import { useAuth } from '../context/AuthContext';
import { computeComplaintStats, getComplaintsForCitizen } from '../lib/complaints';

export function CitizenDashboard() {
  const { user } = useAuth();
  const complaints = user ? getComplaintsForCitizen(user.id) : [];
  const stats = computeComplaintStats(complaints);
  const recentComplaints = complaints.slice(0, 4);

  return (
    <AppLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Welcome back, {user?.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600 sm:text-base">
              Your neighbourhood matters. What would you like to report today?
            </p>
          </div>
          <Link to="/track" className="svara-btn-secondary">
            <Search className="h-4 w-4" />
            Track a Ticket
          </Link>
        </div>

        {/* Prominent Voice Reporting Card */}
        <section className="rounded-3xl bg-indigo-950 p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-900/90 px-3 py-1 text-xs font-semibold text-blue-200">
                <Mic className="h-3.5 w-3.5" />
                Voice-First Reporting
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                Report a civic issue
              </h2>
              <p className="mt-2 text-sm text-indigo-100 sm:text-base">
                Just tell us what happened. SVARA transcribes your speech, detects the category, and creates a trackable complaint.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                to="/report"
                className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-blue-600 px-6 py-4 text-base font-semibold text-white shadow-md transition hover:bg-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-400/40"
              >
                <Mic className="h-5 w-5" />
                Start speaking
              </Link>
              <Link
                to="/report?mode=text"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-indigo-700 bg-indigo-900/60 px-5 py-4 text-sm font-semibold text-indigo-100 transition hover:bg-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              >
                <Keyboard className="h-4 w-4" />
                Type instead
              </Link>
            </div>
          </div>
        </section>

        {/* Citizen Statistics */}
        <section aria-label="Your complaint statistics">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatsCard
              label="Total Complaints"
              value={stats.total}
              helper="Submitted from your account"
              icon={FileText}
              tone="indigo"
            />
            <StatsCard
              label="Active Complaints"
              value={stats.active}
              helper="Submitted, acknowledged, or in progress"
              icon={Clock}
              tone="amber"
            />
            <StatsCard
              label="Resolved Complaints"
              value={stats.resolved}
              helper="Marked resolved by civic admin"
              icon={CheckCircle2}
              tone="emerald"
            />
          </div>
        </section>

        {/* Recent Complaints */}
        <section aria-label="Recent complaints" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Recent complaints
            </h2>
            {complaints.length > 0 && (
              <Link
                to="/complaints"
                className="text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                View all ({complaints.length})
              </Link>
            )}
          </div>

          {recentComplaints.length === 0 ? (
            <EmptyState
              icon={Mic}
              title="Your neighbourhood is waiting for its first report."
              description="Speak or type about a pothole, overflowing bin, streetlight outage, or water leak to register your first complaint."
              actionLabel="Report an issue"
              actionTo="/report"
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {recentComplaints.map((complaint) => (
                <ComplaintCard key={complaint.id} complaint={complaint} />
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
