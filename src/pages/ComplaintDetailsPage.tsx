import {
  ArrowLeft,
  Calendar,
  MapPin,
  MessageSquareText,
  ShieldAlert,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { SeverityBadge, StatusBadge } from '../components/StatusBadge';
import { StatusTimeline } from '../components/StatusTimeline';
import { useAuth } from '../context/AuthContext';
import { getComplaintById } from '../lib/complaints';
import {
  buildStatusSpokenMessage,
  isSpeechSynthesisSupported,
  speakText,
  stopSpeaking,
} from '../lib/speech';

export function ComplaintDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { user, settings } = useAuth();
  const [spokenPreview, setSpokenPreview] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const complaint = id ? getComplaintById(id) : undefined;

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  if (!complaint) {
    return (
      <AppLayout>
        <div className="svara-card mx-auto max-w-lg p-8 text-center">
          <h1 className="text-xl font-bold text-slate-900">Complaint Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">
            We could not find a complaint matching that ID.
          </p>
          <Link to="/complaints" className="svara-btn-primary mt-6">
            Back to My Complaints
          </Link>
        </div>
      </AppLayout>
    );
  }

  if (user?.role === 'citizen' && complaint.ownerId !== user.id) {
    return (
      <AppLayout>
        <div className="svara-card mx-auto max-w-lg p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Unauthorized Access
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            You can only view complaints submitted from your own citizen account.
          </p>
          <Link to="/complaints" className="svara-btn-primary mt-6">
            Back to My Complaints
          </Link>
        </div>
      </AppLayout>
    );
  }

  const spokenMessage = buildStatusSpokenMessage(
    complaint.ticketId,
    complaint.status,
    complaint.resolutionNote
  );

  const handleHearStatus = () => {
    setSpokenPreview(spokenMessage);
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    if (isSpeechSynthesisSupported() && settings.voiceResponsesEnabled) {
      speakText(spokenMessage, {
        lang: 'en-IN',
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/complaints"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-indigo-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to My Complaints
          </Link>

          <button
            type="button"
            onClick={handleHearStatus}
            className="svara-btn-accent"
          >
            {isSpeaking ? (
              <>
                <VolumeX className="h-4 w-4" />
                Stop Voice
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4" />
                Hear Status
              </>
            )}
          </button>
        </div>

        {spokenPreview && (
          <div
            role="status"
            className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
              Voice Status Response
            </p>
            <p className="mt-1 font-medium">&ldquo;{spokenPreview}&rdquo;</p>
          </div>
        )}

        {/* Main Complaint Card */}
        <div className="svara-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-lg bg-indigo-50 px-3 py-1 font-mono text-sm font-bold text-indigo-950">
                  {complaint.ticketId}
                </span>
                <span className="text-sm font-medium text-slate-500">
                  {complaint.category}
                </span>
              </div>
              <h1 className="mt-3 text-2xl font-bold text-slate-900">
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
              Description
            </h2>
            <p className="mt-2 text-base leading-relaxed text-slate-700">
              {complaint.description}
            </p>
            {complaint.additionalNotes && (
              <p className="mt-2 text-sm text-slate-500">
                Additional notes: {complaint.additionalNotes}
              </p>
            )}
          </div>

          <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <div>
                <p className="text-xs font-medium text-slate-500">Location</p>
                <p className="font-semibold text-slate-900">{complaint.location}</p>
                {complaint.latitude !== undefined &&
                  complaint.longitude !== undefined && (
                    <p className="mt-0.5 font-mono text-xs text-slate-500">
                      GPS: {complaint.latitude}, {complaint.longitude}
                    </p>
                  )}
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-indigo-700" />
              <div>
                <p className="text-xs font-medium text-slate-500">Submitted On</p>
                <p className="font-semibold text-slate-900">
                  {new Date(complaint.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          </div>

          {complaint.resolutionNote && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800">
                <MessageSquareText className="h-4 w-4" />
                Administrator Update Note
              </div>
              <p className="mt-1.5 text-sm font-medium text-emerald-950">
                {complaint.resolutionNote}
              </p>
            </div>
          )}
        </div>

        {/* Status Timeline */}
        <div className="svara-card p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-slate-900">
            Status Timeline
          </h2>
          <p className="mt-1 mb-6 text-sm text-slate-600">
            Completed and current stages for your complaint.
          </p>
          <StatusTimeline history={complaint.statusHistory} />
        </div>
      </div>
    </AppLayout>
  );
}
