import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Edit3,
  MapPin,
  Navigation,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { SeverityBadge, StatusBadge } from '../components/StatusBadge';
import { VoiceRecorder } from '../components/VoiceRecorder';
import { useAuth } from '../context/AuthContext';
import {
  classifyComplaint,
  COMPLAINT_CATEGORIES,
} from '../lib/classification';
import { createComplaint } from '../lib/complaints';
import {
  formatManualLocation,
  isGeolocationSupported,
  requestCurrentLocation,
} from '../lib/location';
import {
  buildSubmissionSpokenMessage,
  isSpeechSynthesisSupported,
  speakText,
  stopSpeaking,
} from '../lib/speech';
import { Complaint, ComplaintSeverity } from '../types';

type ReportStep = 'capture' | 'review' | 'submitted';

interface ReportDraft {
  step: 'capture' | 'review';
  transcript: string;
  language: string;
  category: string;
  title: string;
  description: string;
  severity: ComplaintSeverity;
  additionalNotes: string;
  street: string;
  area: string;
  landmark: string;
  city: string;
}

function getDraftKey(userId?: string): string {
  return `svara_report_draft_${userId || 'guest'}`;
}

function readDraft(userId?: string): Partial<ReportDraft> | null {
  try {
    const raw = window.sessionStorage.getItem(getDraftKey(userId));
    if (!raw) return null;
    return JSON.parse(raw) as Partial<ReportDraft>;
  } catch {
    return null;
  }
}

function clearDraft(userId?: string): void {
  try {
    window.sessionStorage.removeItem(getDraftKey(userId));
  } catch {
    // ignore
  }
}

export function ReportPage() {
  const { user, settings, addToast } = useAuth();
  const navigate = useNavigate();
  const initialDraft = readDraft(user?.id);

  const [step, setStep] = useState<ReportStep>(
    initialDraft?.step === 'review' ? 'review' : 'capture'
  );
  const [transcript, setTranscript] = useState(initialDraft?.transcript || '');
  const [language, setLanguage] = useState(
    initialDraft?.language || settings.speechLanguage || 'en-IN'
  );

  // Review form fields
  const [category, setCategory] = useState<string>(
    initialDraft?.category || 'Road Damage / Pothole'
  );
  const [title, setTitle] = useState(initialDraft?.title || '');
  const [description, setDescription] = useState(initialDraft?.description || '');
  const [severity, setSeverity] = useState<ComplaintSeverity>(
    initialDraft?.severity || 'Medium'
  );
  const [additionalNotes, setAdditionalNotes] = useState(
    initialDraft?.additionalNotes || ''
  );

  // Location fields
  const [street, setStreet] = useState(initialDraft?.street || '');
  const [area, setArea] = useState(initialDraft?.area || '');
  const [landmark, setLandmark] = useState(initialDraft?.landmark || '');
  const [city, setCity] = useState(initialDraft?.city || 'Bengaluru');
  const [latitude, setLatitude] = useState<number | undefined>(undefined);
  const [longitude, setLongitude] = useState<number | undefined>(undefined);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsConfirmed, setGpsConfirmed] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);
  const [submittedComplaint, setSubmittedComplaint] = useState<Complaint | null>(null);
  const [isMuted, setIsMuted] = useState(!settings.voiceResponsesEnabled);

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (step === 'submitted') return;
    try {
      const draft: ReportDraft = {
        step,
        transcript,
        language,
        category,
        title,
        description,
        severity,
        additionalNotes,
        street,
        area,
        landmark,
        city,
      };
      window.sessionStorage.setItem(getDraftKey(user?.id), JSON.stringify(draft));
    } catch {
      // ignore sessionStorage quota/unavailability errors
    }
  }, [
    step,
    transcript,
    language,
    category,
    title,
    description,
    severity,
    additionalNotes,
    street,
    area,
    landmark,
    city,
    user?.id,
  ]);

  const handleAnalyzeTranscript = () => {
    const clean = transcript.trim();
    if (!clean) {
      setFormError('Please speak or enter your complaint before continuing.');
      return;
    }

    const result = classifyComplaint(clean);
    setCategory(result.category);
    setSeverity(result.severity);
    setTitle(result.title);
    setDescription(clean);

    // Populate suggested location hints from transcript if user hasn't typed them yet
    if (result.suggestedLocation) {
      if (!street && result.suggestedLocation.street) {
        setStreet(result.suggestedLocation.street);
      }
      if (!area && result.suggestedLocation.area) {
        setArea(result.suggestedLocation.area);
      }
      if (!landmark && result.suggestedLocation.landmark) {
        setLandmark(result.suggestedLocation.landmark);
      }
    }

    setFormError(null);
    setStep('review');
  };

  const handleRequestGps = async () => {
    setGpsError(null);
    setGpsStatus(null);
    setGpsConfirmed(false);
    setGpsLoading(true);
    try {
      const coords = await requestCurrentLocation();
      setLatitude(coords.latitude);
      setLongitude(coords.longitude);
      setGpsStatus(
        `Location detected (${coords.latitude}, ${coords.longitude}). Please confirm below that this matches the issue site.`
      );
    } catch (err) {
      setGpsError(
        err instanceof Error
          ? err.message
          : 'Could not retrieve current location.'
      );
    } finally {
      setGpsLoading(false);
    }
  };

  const combinedManualLocation = formatManualLocation({
    street,
    landmark,
    area,
    city,
  });

  const handleSubmitComplaint = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!user) {
      setFormError('Your session has expired. Please log in again.');
      return;
    }

    if (!title.trim() || !description.trim() || !category.trim()) {
      setFormError('Please fill in the complaint category, title, and description.');
      return;
    }

    const hasManualPlace = Boolean(street.trim() || area.trim() || landmark.trim());
    const hasConfirmedGps =
      latitude !== undefined && longitude !== undefined && gpsConfirmed;

    if (!hasManualPlace && !hasConfirmedGps) {
      setFormError(
        'Please enter at least a street, area, or landmark, or detect and confirm your GPS coordinates.'
      );
      return;
    }

    if (latitude !== undefined && longitude !== undefined && !gpsConfirmed) {
      setFormError(
        'Please confirm whether the detected GPS coordinates represent the issue location (or clear GPS coordinates).'
      );
      return;
    }

    const finalLocation =
      combinedManualLocation ||
      `GPS (${latitude}, ${longitude}), ${city.trim() || 'Bengaluru'}`;

    try {
      const created = createComplaint({
        owner: user,
        category,
        title,
        description,
        location: finalLocation,
        latitude: hasConfirmedGps ? latitude : undefined,
        longitude: hasConfirmedGps ? longitude : undefined,
        severity,
        additionalNotes,
      });

      clearDraft(user.id);
      setSubmittedComplaint(created);
      setStep('submitted');
      addToast('success', `Complaint ${created.ticketId} registered.`);

      const spokenText = buildSubmissionSpokenMessage(created.ticketId);
      if (!isMuted && settings.voiceResponsesEnabled) {
        speakText(spokenText, { lang: 'en-IN' });
      }
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Failed to save your complaint. Please try again.'
      );
    }
  };

  const handleToggleMute = () => {
    if (!submittedComplaint) return;
    if (!isMuted) {
      stopSpeaking();
      setIsMuted(true);
    } else {
      setIsMuted(false);
      speakText(buildSubmissionSpokenMessage(submittedComplaint.ticketId), {
        lang: 'en-IN',
      });
    }
  };

  const handleResetNewReport = () => {
    stopSpeaking();
    clearDraft(user?.id);
    setTranscript('');
    setTitle('');
    setDescription('');
    setAdditionalNotes('');
    setStreet('');
    setArea('');
    setLandmark('');
    setCity('Bengaluru');
    setLatitude(undefined);
    setLongitude(undefined);
    setGpsStatus(null);
    setGpsError(null);
    setGpsConfirmed(false);
    setFormError(null);
    setSubmittedComplaint(null);
    setStep('capture');
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Top Progress Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Report an Issue
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Speak naturally or type your issue, verify details, and get a trackable ticket ID.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span
              className={`rounded-full px-3 py-1 ${
                step === 'capture'
                  ? 'bg-indigo-950 text-white'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              1. Speak / Type
            </span>
            <span
              className={`rounded-full px-3 py-1 ${
                step === 'review'
                  ? 'bg-indigo-950 text-white'
                  : step === 'submitted'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-200 text-slate-600'
              }`}
            >
              2. Review &amp; Confirm
            </span>
            <span
              className={`rounded-full px-3 py-1 ${
                step === 'submitted'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-200 text-slate-600'
              }`}
            >
              3. Ticket Issued
            </span>
          </div>
        </div>

        {/* STEP 1: VOICE / TEXT CAPTURE */}
        {step === 'capture' && (
          <>
            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}
            <VoiceRecorder
              transcript={transcript}
              onTranscriptChange={setTranscript}
              language={language}
              onLanguageChange={setLanguage}
              onAnalyze={handleAnalyzeTranscript}
            />
          </>
        )}

        {/* STEP 2: REVIEW & CONFIRM */}
        {step === 'review' && (
          <form onSubmit={handleSubmitComplaint} className="space-y-6" noValidate>
            <div className="svara-card p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Review &amp; Confirm Complaint
                  </h2>
                  <p className="text-sm text-slate-600">
                    SVARA pre-filled these details from your description. Edit anything before submitting.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('capture')}
                  className="svara-btn-secondary"
                >
                  <Edit3 className="h-4 w-4" />
                  Edit Speech
                </button>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="review-category"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Issue Category *
                  </label>
                  <select
                    id="review-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="svara-input mt-1.5"
                  >
                    {COMPLAINT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="review-severity"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Suggested Severity *
                  </label>
                  <select
                    id="review-severity"
                    value={severity}
                    onChange={(e) =>
                      setSeverity(e.target.value as ComplaintSeverity)
                    }
                    className="svara-input mt-1.5"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="review-title"
                  className="block text-sm font-medium text-slate-700"
                >
                  Complaint Title *
                </label>
                <input
                  id="review-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="svara-input mt-1.5"
                />
              </div>

              <div>
                <label
                  htmlFor="review-description"
                  className="block text-sm font-medium text-slate-700"
                >
                  Description *
                </label>
                <textarea
                  id="review-description"
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="svara-input mt-1.5"
                />
              </div>

              {/* Location Section */}
              <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                      <MapPin className="h-4 w-4 text-blue-600" />
                      Issue Location *
                    </h3>
                    <p className="text-xs text-slate-600">
                      Enter the exact neighbourhood details or optionally detect your current GPS coordinates.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleRequestGps}
                    disabled={gpsLoading || !isGeolocationSupported()}
                    className="svara-btn-secondary text-xs"
                  >
                    <Navigation className="h-3.5 w-3.5 text-blue-600" />
                    {gpsLoading ? 'Detecting...' : 'Use my current location'}
                  </button>
                </div>

                {gpsError && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    {gpsError}
                  </div>
                )}

                {gpsStatus && latitude !== undefined && longitude !== undefined && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5 text-xs text-blue-950 space-y-2">
                    <p className="font-semibold">{gpsStatus}</p>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={gpsConfirmed}
                          onChange={(e) => setGpsConfirmed(e.target.checked)}
                          className="h-4 w-4 rounded border-blue-400 text-blue-600 focus:ring-blue-600"
                        />
                        Confirm that the issue is at this detected GPS location
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setLatitude(undefined);
                          setLongitude(undefined);
                          setGpsStatus(null);
                          setGpsConfirmed(false);
                        }}
                        className="font-semibold text-slate-600 underline hover:text-slate-900"
                      >
                        Clear GPS
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="loc-street"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Street / Cross
                    </label>
                    <input
                      id="loc-street"
                      type="text"
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="e.g. 5th Cross"
                      className="svara-input mt-1"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="loc-area"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Area / Neighbourhood
                    </label>
                    <input
                      id="loc-area"
                      type="text"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      placeholder="e.g. Koramangala"
                      className="svara-input mt-1"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="loc-landmark"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Landmark
                    </label>
                    <input
                      id="loc-landmark"
                      type="text"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="e.g. Near bus stop"
                      className="svara-input mt-1"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="loc-city"
                      className="block text-xs font-medium text-slate-700"
                    >
                      City
                    </label>
                    <input
                      id="loc-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Bengaluru"
                      className="svara-input mt-1"
                    />
                  </div>
                </div>

                {combinedManualLocation && (
                  <p className="text-xs text-slate-600">
                    Formatted location:{' '}
                    <span className="font-semibold text-slate-900">
                      {combinedManualLocation}
                    </span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="review-notes"
                  className="block text-sm font-medium text-slate-700"
                >
                  Additional Notes (optional)
                </label>
                <input
                  id="review-notes"
                  type="text"
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="Any helpful landmarks or safety context"
                  className="svara-input mt-1.5"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      clearDraft(user?.id);
                      navigate('/citizen');
                    }}
                    className="svara-btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep('capture')}
                    className="svara-btn-secondary"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Edit
                  </button>
                </div>

                <button type="submit" className="svara-btn-primary px-6 py-3">
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm and Submit
                </button>
              </div>
            </div>
          </form>
        )}

        {/* STEP 3: CONFIRMATION SCREEN */}
        {step === 'submitted' && submittedComplaint && (
          <div className="svara-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">
                    Your voice has been heard.
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {buildSubmissionSpokenMessage(submittedComplaint.ticketId)}
                  </p>
                </div>
              </div>

              {isSpeechSynthesisSupported() && (
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="svara-btn-secondary text-xs"
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="h-4 w-4 text-slate-500" />
                      Unmute Voice
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4 text-blue-600" />
                      Mute Voice
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-900">
                    Reference Ticket ID
                  </span>
                  <p className="mt-1 font-mono text-2xl font-bold text-indigo-950">
                    {submittedComplaint.ticketId}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <SeverityBadge severity={submittedComplaint.severity} />
                  <StatusBadge status={submittedComplaint.status} />
                </div>
              </div>
            </div>

            <dl className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-slate-500">Category</dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {submittedComplaint.category}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Submitted Date</dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {new Date(submittedComplaint.createdAt).toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-slate-500">Title</dt>
                <dd className="mt-1 font-semibold text-slate-900">
                  {submittedComplaint.title}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-slate-500">Description</dt>
                <dd className="mt-1 text-slate-700">
                  {submittedComplaint.description}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-slate-500">Location</dt>
                <dd className="mt-1 font-medium text-slate-900">
                  {submittedComplaint.location}
                </dd>
              </div>
            </dl>

            <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              Prototype notice: This complaint is stored locally in your browser prototype and has not been sent to a real municipality.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/track?ticket=${submittedComplaint.ticketId}`}
                className="svara-btn-primary"
              >
                Track Complaint
              </Link>
              <button
                type="button"
                onClick={handleResetNewReport}
                className="svara-btn-accent"
              >
                Report Another Issue
              </button>
              <Link to="/citizen" className="svara-btn-secondary">
                Return to Dashboard
              </Link>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
