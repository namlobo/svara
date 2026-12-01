import {
  AlertCircle,
  Mic,
  Search,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { SeverityBadge, StatusBadge } from '../components/StatusBadge';
import { StatusTimeline } from '../components/StatusTimeline';
import { useAuth } from '../context/AuthContext';
import {
  findComplaintByTicketId,
  getComplaintsForCitizen,
} from '../lib/complaints';
import {
  BrowserSpeechRecognition,
  buildStatusSpokenMessage,
  extractTicketIdFromSpeech,
  getSpeechRecognitionConstructor,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  mapSpeechError,
  speakText,
  stopSpeaking,
} from '../lib/speech';
import { Complaint } from '../types';

export function TrackComplaintPage() {
  const { user, settings } = useAuth();
  const [searchParams] = useSearchParams();
  const initialTicket = searchParams.get('ticket') || '';

  const [ticketInput, setTicketInput] = useState(initialTicket);
  const [resultComplaint, setResultComplaint] = useState<Complaint | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [spokenText, setSpokenText] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Voice tracking state
  const [isListening, setIsListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const recentComplaints = user ? getComplaintsForCitizen(user.id).slice(0, 5) : [];

  const performLookup = (ticketIdValue: string) => {
    if (!user) return;
    stopSpeaking();
    setIsSpeaking(false);
    setSpokenText(null);
    setSearchError(null);

    const res = findComplaintByTicketId(ticketIdValue, user);
    if (res.error || !res.complaint) {
      setResultComplaint(null);
      setSearchError(res.error || 'Complaint not found.');
      return;
    }

    setResultComplaint(res.complaint);
  };

  useEffect(() => {
    if (initialTicket && user) {
      performLookup(initialTicket);
    }
    return () => {
      stopSpeaking();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTicket, user?.id]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    performLookup(ticketInput);
  };

  const handleVoiceTrack = () => {
    setVoiceFeedback(null);
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionConstructor();
    if (!Ctor) {
      setVoiceFeedback(
        'Voice tracking is unavailable in this browser. Please type your ticket ID manually (e.g., SV-2026-0001).'
      );
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.lang = 'en-IN';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceFeedback('Listening... say your ticket ID such as "SV 2026 0001".');
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript || '';
        const detected = extractTicketIdFromSpeech(transcript);
        if (detected) {
          setTicketInput(detected);
          setVoiceFeedback(`Detected ticket ID: ${detected}`);
          performLookup(detected);
        } else {
          setVoiceFeedback(
            `Heard "${transcript}", but could not recognize a ticket ID. Please enter it manually.`
          );
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        setVoiceFeedback(mapSpeechError(event.error));
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceFeedback('Could not start voice tracking. Please enter your ticket ID manually.');
    }
  };

  const handleHearStatus = () => {
    if (!resultComplaint) return;
    const message = buildStatusSpokenMessage(
      resultComplaint.ticketId,
      resultComplaint.status,
      resultComplaint.resolutionNote
    );
    setSpokenText(message);

    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }

    if (isSpeechSynthesisSupported() && settings.voiceResponsesEnabled) {
      speakText(message, {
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
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Track Complaint
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Enter or speak your SVARA ticket ID to check and hear the latest status.
          </p>
        </div>

        {/* Search & Voice Tracking Box */}
        <div className="svara-card p-6 space-y-4">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 sm:flex-row"
            noValidate
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <label htmlFor="ticket-lookup-input" className="sr-only">
                Ticket ID
              </label>
              <input
                id="ticket-lookup-input"
                type="text"
                value={ticketInput}
                onChange={(e) => setTicketInput(e.target.value)}
                placeholder="Enter Ticket ID (e.g. SV-2026-0001)"
                className="svara-input pl-10 font-mono uppercase"
              />
            </div>

            <div className="flex gap-2">
              <button type="submit" className="svara-btn-primary">
                <Search className="h-4 w-4" />
                Track
              </button>

              <button
                type="button"
                onClick={handleVoiceTrack}
                disabled={!isSpeechRecognitionSupported()}
                className={
                  isListening
                    ? 'inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white'
                    : 'svara-btn-secondary'
                }
                title="Speak your ticket ID"
              >
                {isListening ? (
                  <>
                    <Square className="h-4 w-4 fill-current" />
                    Stop
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4 text-blue-600" />
                    Speak ID
                  </>
                )}
              </button>
            </div>
          </form>

          {voiceFeedback && (
            <p className="rounded-xl border border-indigo-100 bg-indigo-50/60 px-3.5 py-2.5 text-xs font-medium text-indigo-950">
              {voiceFeedback}
            </p>
          )}

          {searchError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{searchError}</span>
            </div>
          )}

          {/* Quick Select from Recent Complaints */}
          {recentComplaints.length > 0 && (
            <div className="border-t border-slate-100 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Your Recent Tickets
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {recentComplaints.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setTicketInput(c.ticketId);
                      performLookup(c.ticketId);
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                      resultComplaint?.ticketId === c.ticketId
                        ? 'border-indigo-950 bg-indigo-950 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-400 hover:bg-indigo-50/50'
                    }`}
                  >
                    <span className="font-mono font-semibold">{c.ticketId}</span>
                    <span className="ml-1.5 opacity-80">• {c.status}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Result Panel */}
        {resultComplaint && (
          <div className="space-y-6">
            <div className="svara-card p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-indigo-50 px-3 py-1 font-mono text-sm font-bold text-indigo-950">
                      {resultComplaint.ticketId}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {resultComplaint.category}
                    </span>
                  </div>
                  <h2 className="mt-3 text-xl font-bold text-slate-900">
                    {resultComplaint.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {resultComplaint.location}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <SeverityBadge severity={resultComplaint.severity} />
                  <StatusBadge status={resultComplaint.status} />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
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

                <Link
                  to={`/complaints/${resultComplaint.id}`}
                  className="text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  Open full complaint details →
                </Link>
              </div>

              {spokenText && (
                <div
                  role="status"
                  className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">
                    Spoken Status Response
                  </p>
                  <p className="mt-1 font-medium">&ldquo;{spokenText}&rdquo;</p>
                </div>
              )}

              {resultComplaint.resolutionNote && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-950">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                    Administrator Note:
                  </span>
                  <p className="mt-1 font-medium">{resultComplaint.resolutionNote}</p>
                </div>
              )}
            </div>

            <div className="svara-card p-6 sm:p-8">
              <h3 className="mb-5 text-lg font-semibold text-slate-900">
                Status Timeline
              </h3>
              <StatusTimeline history={resultComplaint.statusHistory} />
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
