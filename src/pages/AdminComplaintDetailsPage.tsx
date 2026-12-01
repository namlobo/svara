import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Mail,
  MapPin,
  User as UserIcon,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { SeverityBadge, StatusBadge } from '../components/StatusBadge';
import { StatusTimeline } from '../components/StatusTimeline';
import { useAuth } from '../context/AuthContext';
import { getComplaintById, updateComplaintStatus } from '../lib/complaints';
import { ComplaintStatus } from '../types';

const STATUS_OPTIONS: ComplaintStatus[] = [
  'Submitted',
  'Acknowledged',
  'In Progress',
  'Resolved',
];

export function AdminComplaintDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { addToast } = useAuth();

  const initialComplaint = id ? getComplaintById(id) : undefined;
  const [complaint, setComplaint] = useState(initialComplaint);
  const [status, setStatus] = useState<ComplaintStatus>(
    initialComplaint?.status || 'Submitted'
  );
  const [resolutionNote, setResolutionNote] = useState(
    initialComplaint?.resolutionNote || ''
  );
  const [error, setError] = useState<string | null>(null);

  if (!complaint) {
    return (
      <AppLayout>
        <div className="svara-card mx-auto max-w-lg p-8 text-center">
          <h1 className="text-xl font-bold text-slate-900">Complaint Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">
            The requested complaint record does not exist.
          </p>
          <Link to="/admin/complaints" className="svara-btn-primary mt-6">
            Back to All Complaints
          </Link>
        </div>
      </AppLayout>
    );
  }

  const handleUpdateStatus = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const updated = updateComplaintStatus({
        complaintId: complaint.id,
        status,
        resolutionNote,
      });
      setComplaint(updated);
      addToast(
        'success',
        `Complaint ${updated.ticketId} updated to "${updated.status}".`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to update complaint status.'
      );
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/admin/complaints"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Complaints
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Complaint Details */}
          <div className="space-y-6 lg:col-span-7">
            <div className="svara-card p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-indigo-50 px-3 py-1 font-mono text-sm font-bold text-indigo-950">
                      {complaint.ticketId}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {complaint.category}
                    </span>
                  </div>
                  <h1 className="mt-3 text-xl font-bold text-slate-900">
                    {complaint.title}
                  </h1>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <SeverityBadge severity={complaint.severity} />
                  <StatusBadge status={complaint.status} />
                </div>
              </div>

              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Citizen Description
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                  {complaint.description}
                </p>
                {complaint.additionalNotes && (
                  <p className="mt-2 text-xs text-slate-500">
                    Additional notes: {complaint.additionalNotes}
                  </p>
                )}
              </div>

              <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-xs sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <UserIcon className="mt-0.5 h-4 w-4 text-indigo-700" />
                  <div>
                    <p className="text-slate-500">Reported By</p>
                    <p className="font-semibold text-slate-900">
                      {complaint.ownerName}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4 text-indigo-700" />
                  <div>
                    <p className="text-slate-500">Citizen Email</p>
                    <p className="font-semibold text-slate-900">
                      {complaint.ownerEmail}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 text-blue-600" />
                  <div>
                    <p className="text-slate-500">Location</p>
                    <p className="font-semibold text-slate-900">
                      {complaint.location}
                    </p>
                    {complaint.latitude !== undefined &&
                      complaint.longitude !== undefined && (
                        <p className="font-mono text-[11px] text-slate-500">
                          GPS: {complaint.latitude}, {complaint.longitude}
                        </p>
                      )}
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="mt-0.5 h-4 w-4 text-slate-500" />
                  <div>
                    <p className="text-slate-500">Created Timestamp</p>
                    <p className="font-semibold text-slate-900">
                      {new Date(complaint.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="svara-card p-6">
              <h2 className="mb-4 text-base font-semibold text-slate-900">
                Status History
              </h2>
              <StatusTimeline history={complaint.statusHistory} />
            </div>
          </div>

          {/* Admin Status Update Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleUpdateStatus}
              className="svara-card sticky top-6 p-6 space-y-5"
              noValidate
            >
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Update Complaint Status
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Changes are saved immediately and visible to the citizen on login or tracking.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-status-select"
                  className="block text-sm font-medium text-slate-700"
                >
                  Complaint Status
                </label>
                <select
                  id="admin-status-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ComplaintStatus)}
                  className="svara-input mt-1.5"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="admin-resolution-note"
                  className="block text-sm font-medium text-slate-700"
                >
                  Resolution / Administrative Note
                </label>
                <textarea
                  id="admin-resolution-note"
                  rows={4}
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  placeholder="e.g. Assigned to the road maintenance team for inspection."
                  className="svara-input mt-1.5"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  This note will appear on the citizen&apos;s complaint view and be spoken by &ldquo;Hear Status&rdquo;.
                </p>
              </div>

              <button type="submit" className="svara-btn-primary w-full py-3">
                <CheckCircle2 className="h-4 w-4" />
                Save Status Update
              </button>
            </form>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
