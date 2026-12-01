import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Globe,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Square,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BrowserSpeechRecognition,
  getSpeechRecognitionConstructor,
  isSpeechRecognitionSupported,
  mapSpeechError,
  SAMPLE_COMPLAINTS,
  SPEECH_LANGUAGE_OPTIONS,
} from '../lib/speech';

interface VoiceRecorderProps {
  transcript: string;
  onTranscriptChange: (value: string) => void;
  language: string;
  onLanguageChange: (lang: string) => void;
  onAnalyze?: () => void;
}

const FATAL_SPEECH_ERRORS = new Set([
  'not-allowed',
  'service-not-allowed',
  'audio-capture',
  'language-not-supported',
  'network',
]);

export function VoiceRecorder({
  transcript,
  onTranscriptChange,
  language,
  onLanguageChange,
  onAnalyze,
}: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);

  // Diagnostic microphone level tester state
  const [isTestingMic, setIsTestingMic] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [micTestMessage, setMicTestMessage] = useState<string | null>(null);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const transcriptRef = useRef(transcript);
  const interimRef = useRef('');
  const userStoppedRef = useRef(false);
  const fatalErrorRef = useRef(false);
  const hadResultRef = useRef(false);
  const lastErrorCodeRef = useRef<string | null>(null);
  const sessionStartedAtRef = useRef<number>(0);

  const micStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  const stopMicTest = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setIsTestingMic(false);
    setMicLevel(0);
  }, []);

  const commitInterimToTranscript = useCallback(() => {
    const pending = interimRef.current.trim();
    if (!pending) return;
    const base = transcriptRef.current.trim();
    const combined = base ? `${base} ${pending}` : pending;
    transcriptRef.current = combined;
    interimRef.current = '';
    setInterimText('');
    onTranscriptChange(combined);
  }, [onTranscriptChange]);

  const detachAndAbort = useCallback((instance: BrowserSpeechRecognition | null) => {
    if (!instance) return;
    instance.onstart = null;
    instance.onresult = null;
    instance.onerror = null;
    instance.onend = null;
    try {
      instance.abort();
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    return () => {
      userStoppedRef.current = true;
      detachAndAbort(recognitionRef.current);
      recognitionRef.current = null;
      stopMicTest();
    };
  }, [detachAndAbort, stopMicTest]);

  const supported = isSpeechRecognitionSupported();

  const stopRecording = useCallback(() => {
    userStoppedRef.current = true;
    commitInterimToTranscript();
    if (recognitionRef.current) {
      const current = recognitionRef.current;
      try {
        current.stop();
      } catch {
        detachAndAbort(current);
      }
    }
    setIsRecording(false);
    setInterimText('');
  }, [commitInterimToTranscript, detachAndAbort]);

  const startRecognitionSession = useCallback(
    (langCode: string) => {
      const SpeechRecognitionCtor = getSpeechRecognitionConstructor();
      if (!SpeechRecognitionCtor) {
        setSpeechError(
          'Speech recognition is not supported in this browser. Please type your complaint below or select one of the sample transcripts.'
        );
        return;
      }

      // Ensure mic test stream is closed so Windows audio drivers don't contend with SpeechRecognition
      stopMicTest();

      if (recognitionRef.current) {
        detachAndAbort(recognitionRef.current);
        recognitionRef.current = null;
      }

      try {
        const recognition = new SpeechRecognitionCtor();
        recognition.lang = langCode;
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        userStoppedRef.current = false;
        fatalErrorRef.current = false;
        hadResultRef.current = false;
        lastErrorCodeRef.current = null;
        sessionStartedAtRef.current = Date.now();

        recognition.onstart = () => {
          if (recognitionRef.current !== recognition) return;
          sessionStartedAtRef.current = Date.now();
          setIsRecording(true);
          setSpeechError(null);
        };

        recognition.onresult = (event) => {
          if (recognitionRef.current !== recognition) return;
          hadResultRef.current = true;
          let finalAdded = '';
          let interim = '';

          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const result = event.results[i];
            const text = result[0]?.transcript || '';
            if (result.isFinal) {
              finalAdded += `${text} `;
            } else {
              interim += text;
            }
          }

          if (finalAdded.trim()) {
            const base = transcriptRef.current.trim();
            const combined = base
              ? `${base} ${finalAdded.trim()}`
              : finalAdded.trim();
            transcriptRef.current = combined;
            onTranscriptChange(combined);
          }

          interimRef.current = interim;
          setInterimText(interim);
        };

        recognition.onerror = (event) => {
          if (recognitionRef.current !== recognition) return;
          lastErrorCodeRef.current = event.error;
          commitInterimToTranscript();

          if (
            event.error === 'not-allowed' ||
            event.error === 'service-not-allowed'
          ) {
            setPermissionDenied(true);
          }

          if (FATAL_SPEECH_ERRORS.has(event.error)) {
            fatalErrorRef.current = true;
          }

          if (event.error !== 'aborted' || !userStoppedRef.current) {
            setSpeechError(mapSpeechError(event.error));
          }

          setIsRecording(false);
        };

        recognition.onend = () => {
          if (recognitionRef.current !== recognition) return;
          commitInterimToTranscript();

          const elapsedMs = Date.now() - sessionStartedAtRef.current;

          // If browser paused a continuous session AFTER capturing speech, seamlessly continue
          if (
            !userStoppedRef.current &&
            !fatalErrorRef.current &&
            hadResultRef.current
          ) {
            try {
              startRecognitionSession(langCode);
              return;
            } catch {
              // Fall through to stopped state
            }
          }

          // If recognition stopped abruptly almost immediately with no result and no error message shown
          if (
            !userStoppedRef.current &&
            !hadResultRef.current &&
            !lastErrorCodeRef.current &&
            elapsedMs < 2500
          ) {
            setSpeechError(
              'Recording started and stopped immediately without converting speech. This happens when the browser blocks the cloud Web Speech service (common in Brave or behind strict firewalls/offline), or when the active microphone has no audio signal. Use "Test Microphone" below to verify audio input, or type/select a sample below.'
            );
          }

          setIsRecording(false);
        };

        recognitionRef.current = recognition;
        // Start synchronously on user gesture
        recognition.start();
      } catch {
        setIsRecording(false);
        setSpeechError(
          'Could not start voice recognition. Please retry or enter your complaint manually.'
        );
      }
    },
    [commitInterimToTranscript, detachAndAbort, onTranscriptChange, stopMicTest]
  );

  const startRecording = () => {
    setSpeechError(null);
    setPermissionDenied(false);
    startRecognitionSession(language);
  };

  const handleRetry = () => {
    userStoppedRef.current = true;
    detachAndAbort(recognitionRef.current);
    recognitionRef.current = null;
    interimRef.current = '';
    transcriptRef.current = '';
    setInterimText('');
    setSpeechError(null);
    onTranscriptChange('');
    startRecognitionSession(language);
  };

  const toggleMicTest = async () => {
    if (isTestingMic) {
      stopMicTest();
      return;
    }

    if (isRecording) {
      stopRecording();
    }

    setMicTestMessage(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicTestMessage('Browser microphone testing API is unavailable here.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const trackLabel = stream.getAudioTracks()[0]?.label || 'Default Microphone';

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      setIsTestingMic(true);
      setMicTestMessage(`Active input: ${trackLabel}. Speak to see live audio level.`);

      const tick = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i += 1) {
          sum += data[i];
        }
        const avg = sum / data.length;
        setMicLevel(Math.min(100, Math.round((avg / 90) * 100)));
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setMicTestMessage(
        'Could not access microphone for audio check. Please verify browser & OS mic permissions.'
      );
      stopMicTest();
    }
  };

  const displayTranscript = interimText
    ? `${transcript}${transcript ? ' ' : ''}${interimText}`
    : transcript;

  return (
    <div className="space-y-6">
      {/* Voice Capture Panel */}
      <div className="svara-card p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Speak your civic complaint
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Describe what happened and where. Your progress is automatically saved while you report.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <label htmlFor="speech-language" className="sr-only">
              Speech recognition language
            </label>
            <select
              id="speech-language"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value)}
              disabled={isRecording}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              {SPEECH_LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label} ({opt.nativeLabel})
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="mt-2 text-xs text-slate-500">
          Web Speech recognition requires Chrome or Edge with an active connection to the browser&apos;s speech service; regional dialect accuracy is not guaranteed.
        </p>

        {/* Microphone Action Center */}
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50/40 px-4 py-8 text-center">
          <div className="relative flex items-center justify-center">
            {isRecording && (
              <span
                className="absolute h-24 w-24 rounded-full bg-blue-500/25 animate-pulseRing"
                aria-hidden="true"
              />
            )}
            <button
              type="button"
              onClick={isRecording ? stopRecording : startRecording}
              disabled={!supported && !isRecording}
              className={`relative flex h-20 w-20 items-center justify-center rounded-full shadow-lg transition focus:outline-none focus:ring-4 focus:ring-blue-500/30 ${
                isRecording
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : supported
                    ? 'bg-indigo-950 text-white hover:bg-blue-600'
                    : 'cursor-not-allowed bg-slate-300 text-slate-500'
              }`}
              aria-label={isRecording ? 'Stop recording' : 'Start speaking'}
            >
              {isRecording ? (
                <Square className="h-7 w-7 fill-current" />
              ) : supported ? (
                <Mic className="h-8 w-8" />
              ) : (
                <MicOff className="h-8 w-8" />
              )}
            </button>
          </div>

          <div className="mt-4 flex flex-col items-center">
            {isRecording ? (
              <>
                <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-600 animate-pulse" />
                  Listening in{' '}
                  {SPEECH_LANGUAGE_OPTIONS.find((l) => l.code === language)?.label}...
                </div>
                {/* Animated Waveform */}
                <div
                  className="mt-3 flex h-8 items-center justify-center gap-1.5"
                  aria-hidden="true"
                >
                  {[0, 120, 240, 80, 200, 300, 150, 60].map((delay, idx) => (
                    <span
                      key={idx}
                      style={{ animationDelay: `${delay}ms` }}
                      className="h-7 w-1.5 rounded-full bg-blue-600 animate-wave"
                    />
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm font-semibold text-slate-800">
                {supported
                  ? 'Tap the microphone to start speaking'
                  : 'Browser voice input unavailable — manual mode active'}
              </p>
            )}
          </div>

          {/* Recording Controls */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {!isRecording ? (
              <button
                type="button"
                onClick={startRecording}
                disabled={!supported}
                className="svara-btn-primary"
              >
                <Mic className="h-4 w-4" />
                Start Speaking
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
              >
                <Square className="h-4 w-4 fill-current" />
                Stop Recording
              </button>
            )}

            <button
              type="button"
              onClick={handleRetry}
              disabled={!supported}
              className="svara-btn-secondary"
            >
              <RotateCcw className="h-4 w-4" />
              Retry
            </button>

            <button
              type="button"
              onClick={toggleMicTest}
              className="svara-btn-secondary"
            >
              <Activity className="h-4 w-4 text-blue-600" />
              {isTestingMic ? 'Stop Mic Check' : 'Test Microphone'}
            </button>
          </div>

          {/* Live Microphone Hardware Level Check */}
          {(isTestingMic || micTestMessage) && (
            <div className="mt-4 w-full max-w-md rounded-xl border border-slate-200 bg-white p-3 text-left text-xs">
              {micTestMessage && (
                <p className="font-medium text-slate-700">{micTestMessage}</p>
              )}
              {isTestingMic && (
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all duration-75"
                    style={{ width: `${Math.max(4, micLevel)}%` }}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Fallback / Error Banners */}
        {(!supported || speechError || permissionDenied) && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <p className="font-semibold">
                {!supported
                  ? 'Speech recognition is not supported in this browser'
                  : 'Voice capture notice'}
              </p>
              <p className="mt-1 text-amber-800">
                {speechError ||
                  'Use Chrome or Edge for built-in Web Speech API support, or type / dictate directly into the transcript box below.'}
              </p>
            </div>
          </div>
        )}

        {/* Editable Transcript (Wispr Flow Compatible) */}
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="complaint-transcript"
              className="text-sm font-semibold text-slate-900"
            >
              Complaint Transcript (editable or type manually)
            </label>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              {transcript.trim() && (
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Draft saved
                </span>
              )}
              <span>Supports keyboard typing &amp; Wispr Flow dictation</span>
            </div>
          </div>

          <textarea
            id="complaint-transcript"
            rows={4}
            value={displayTranscript}
            onChange={(e) => {
              interimRef.current = '';
              setInterimText('');
              transcriptRef.current = e.target.value;
              onTranscriptChange(e.target.value);
            }}
            placeholder='Example: "There is a large pothole near the bus stop on 5th Cross in Koramangala. It&apos;s dangerous for bikes."'
            className="svara-input mt-2 resize-y text-base leading-relaxed"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              {transcript.trim().length > 0
                ? `${transcript.trim().split(/\s+/).length} words captured`
                : 'Speak, type, or pick a sample below to begin.'}
            </span>

            {onAnalyze && (
              <button
                type="button"
                onClick={() => {
                  if (isRecording) {
                    stopRecording();
                  }
                  onAnalyze();
                }}
                disabled={!displayTranscript.trim()}
                className="svara-btn-accent"
              >
                <Sparkles className="h-4 w-4" />
                Analyze &amp; Review Complaint
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Sample Complaints for Demo / Fallback */}
      <div className="svara-card p-5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Quick Demo Samples
            </h3>
            <p className="text-xs text-slate-500">
              Click any sample to populate the transcript and test automatic classification.
            </p>
          </div>
        </div>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {SAMPLE_COMPLAINTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => {
                stopRecording();
                setSpeechError(null);
                interimRef.current = '';
                transcriptRef.current = sample.text;
                onTranscriptChange(sample.text);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition hover:border-blue-300 hover:bg-indigo-50/50 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <span className="text-xs font-semibold text-indigo-950">
                {sample.label}
              </span>
              <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                &ldquo;{sample.text}&rdquo;
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
