import { FileText, Filter, Mic, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { ComplaintCard } from '../components/ComplaintCard';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { COMPLAINT_CATEGORIES } from '../lib/classification';
import { getComplaintsForCitizen } from '../lib/complaints';
import { ComplaintStatus } from '../types';

const STATUS_FILTERS: Array<'All' | ComplaintStatus> = [
  'All',
  'Submitted',
  'Acknowledged',
  'In Progress',
  'Resolved',
];

export function MyComplaintsPage() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ComplaintStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const complaints = useMemo(
    () => (user ? getComplaintsForCitizen(user.id) : []),
    [user]
  );

  const filteredComplaints = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return complaints.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        c.ticketId.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q)
      );
    });
  }, [complaints, searchQuery, statusFilter, categoryFilter]);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              My Complaints
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Search, filter, and inspect the progress of all reports you have submitted.
            </p>
          </div>
          <Link to="/report" className="svara-btn-primary">
            <Mic className="h-4 w-4" />
            Report New Issue
          </Link>
        </div>

        {/* Search & Filters */}
        <div className="svara-card p-4 sm:p-5 space-y-4">
          <div className="grid gap-3 sm:grid-cols-12">
            <div className="relative sm:col-span-8">
              <Search
                className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <label htmlFor="citizen-search" className="sr-only">
                Search complaints
              </label>
              <input
                id="citizen-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by Ticket ID, category, title, description, or location..."
                className="svara-input pl-10"
              />
            </div>

            <div className="sm:col-span-4">
              <label htmlFor="citizen-category-filter" className="sr-only">
                Filter by category
              </label>
              <div className="relative">
                <Filter
                  className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
                <select
                  id="citizen-category-filter"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="svara-input pl-10"
                >
                  <option value="All">All Categories</option>
                  {COMPLAINT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  statusFilter === status
                    ? 'bg-indigo-950 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Complaint List */}
        {complaints.length === 0 ? (
          <EmptyState
            icon={Mic}
            title="Your neighbourhood is waiting for its first report."
            description="You haven't submitted any civic issues yet. Speak or type to create your first complaint."
            actionLabel="Report an issue"
            actionTo="/report"
          />
        ) : filteredComplaints.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No matching complaints found"
            description="Try clearing your search query or selecting a different status or category filter."
            actionLabel="Reset filters"
            onAction={() => {
              setSearchQuery('');
              setStatusFilter('All');
              setCategoryFilter('All');
            }}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredComplaints.map((complaint) => (
              <ComplaintCard key={complaint.id} complaint={complaint} />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
