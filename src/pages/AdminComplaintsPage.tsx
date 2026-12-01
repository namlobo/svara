import { ArrowUpDown, ClipboardList, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { EmptyState } from '../components/EmptyState';
import { SeverityBadge, StatusBadge } from '../components/StatusBadge';
import { COMPLAINT_CATEGORIES } from '../lib/classification';
import { getAllComplaintsSorted } from '../lib/complaints';
import { ComplaintSeverity, ComplaintStatus } from '../types';

type SortOption = 'newest' | 'oldest' | 'severity';

const SEVERITY_WEIGHT: Record<ComplaintSeverity, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export function AdminComplaintsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | ComplaintStatus>('All');
  const [severityFilter, setSeverityFilter] = useState<'All' | ComplaintSeverity>('All');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const allComplaints = getAllComplaintsSorted();

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matches = allComplaints.filter((c) => {
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (severityFilter !== 'All' && c.severity !== severityFilter) return false;
      if (!q) return true;
      return (
        c.ticketId.toLowerCase().includes(q) ||
        c.ownerName.toLowerCase().includes(q) ||
        c.ownerEmail.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q)
      );
    });

    return [...matches].sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      if (sortBy === 'severity') {
        const diff = SEVERITY_WEIGHT[b.severity] - SEVERITY_WEIGHT[a.severity];
        if (diff !== 0) return diff;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [allComplaints, searchQuery, categoryFilter, statusFilter, severityFilter, sortBy]);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            All Complaints
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review citizen reports, filter by priority or status, and publish administrative updates.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="svara-card p-4 sm:p-5 space-y-4">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search
                className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <label htmlFor="admin-search" className="sr-only">
                Search complaints
              </label>
              <input
                id="admin-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Ticket ID, citizen, location..."
                className="svara-input pl-10"
              />
            </div>

            <div className="md:col-span-3">
              <label htmlFor="admin-category" className="sr-only">
                Filter by category
              </label>
              <select
                id="admin-category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="svara-input"
              >
                <option value="All">All Categories</option>
                {COMPLAINT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="admin-status" className="sr-only">
                Filter by status
              </label>
              <select
                id="admin-status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'All' | ComplaintStatus)
                }
                className="svara-input"
              >
                <option value="All">All Statuses</option>
                <option value="Submitted">Submitted</option>
                <option value="Acknowledged">Acknowledged</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="admin-severity" className="sr-only">
                Filter by severity
              </label>
              <select
                id="admin-severity"
                value={severityFilter}
                onChange={(e) =>
                  setSeverityFilter(e.target.value as 'All' | ComplaintSeverity)
                }
                className="svara-input"
              >
                <option value="All">All Severities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div className="md:col-span-1">
              <label htmlFor="admin-sort" className="sr-only">
                Sort complaints
              </label>
              <div className="relative">
                <ArrowUpDown
                  className="pointer-events-none absolute left-2.5 top-3 h-4 w-4 text-slate-400 md:hidden"
                  aria-hidden="true"
                />
                <select
                  id="admin-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="svara-input px-2.5"
                  title="Sort complaints"
                >
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="severity">Severity</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Complaints Table / Mobile Cards */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No complaints match your filters"
            description="Adjust your search query or clear filters to inspect all citizen reports."
            actionLabel="Clear Filters"
            onAction={() => {
              setSearchQuery('');
              setCategoryFilter('All');
              setStatusFilter('All');
              setSeverityFilter('All');
            }}
          />
        ) : (
          <>
            {/* Desktop Table */}
            <div className="svara-card hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3.5">Ticket ID</th>
                    <th className="px-4 py-3.5">Citizen</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Description</th>
                    <th className="px-4 py-3.5">Location</th>
                    <th className="px-4 py-3.5">Severity</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Created</th>
                    <th className="px-4 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/80">
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-bold text-indigo-950">
                        {c.ticketId}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-900">{c.ownerName}</p>
                        <p className="text-xs text-slate-500">{c.ownerEmail}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-slate-700">
                        {c.category}
                      </td>
                      <td className="max-w-xs px-4 py-3.5">
                        <p className="font-medium text-slate-900 truncate">
                          {c.title}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {c.description}
                        </p>
                      </td>
                      <td className="max-w-[180px] truncate px-4 py-3.5 text-xs text-slate-600">
                        {c.location}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <SeverityBadge severity={c.severity} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500">
                        {new Date(c.createdAt).toLocaleDateString('en-IN')}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <Link
                          to={`/admin/complaints/${c.id}`}
                          className="inline-flex items-center rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-950 transition hover:bg-indigo-950 hover:text-white"
                        >
                          Manage
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile List */}
            <div className="space-y-3 md:hidden">
              {filtered.map((c) => (
                <Link
                  key={c.id}
                  to={`/admin/complaints/${c.id}`}
                  className="svara-card block p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-950">
                      {c.ticketId}
                    </span>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{c.title}</p>
                  <p className="text-xs text-slate-600">
                    {c.ownerName} • {c.location}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <SeverityBadge severity={c.severity} />
                    <span className="text-xs font-semibold text-blue-600">
                      Review &amp; Update →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
