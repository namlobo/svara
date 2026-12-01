export interface SpeechLanguageOption {
  code: string;
  label: string;
  nativeLabel: string;
}

export const SPEECH_LANGUAGE_OPTIONS: SpeechLanguageOption[] = [
  { code: 'en-IN', label: 'English (India)', nativeLabel: 'English' },
  { code: 'hi-IN', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'kn-IN', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ' },
  { code: 'ta-IN', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'te-IN', label: 'Telugu', nativeLabel: 'తెలుగు' },
  { code: 'ml-IN', label: 'Malayalam', nativeLabel: 'മലയാളം' },
];

export const SAMPLE_COMPLAINTS: Array<{ id: string; label: string; text: string }> = [
  {
    id: 'sample-1',
    label: 'Pothole (Koramangala)',
    text: "There is a large pothole near the bus stop on 5th Cross in Koramangala. It's dangerous for bikes.",
  },
  {
    id: 'sample-2',
    label: 'Garbage Overflow (Indiranagar)',
    text: 'Garbage has been overflowing near the park in Indiranagar for the past three days.',
  },
  {
    id: 'sample-3',
    label: 'Streetlight Out (Jayanagar)',
    text: 'The streetlight near my house in Jayanagar has not been working for a week.',
  },
  {
    id: 'sample-4',
    label: 'Water Leak (HSR Layout)',
    text: 'There is water leaking from a pipe near HSR Layout.',
  },
];

export interface BrowserSpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

export interface BrowserSpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: BrowserSpeechRecognitionAlternative;
}

export interface BrowserSpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: BrowserSpeechRecognitionResult;
  };
}

export interface BrowserSpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

export interface BrowserSpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onstart: ((ev: Event) => void) | null;
  onend: ((ev: Event) => void) | null;
  onresult: ((ev: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((ev: BrowserSpeechRecognitionErrorEvent) => void) | null;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

export function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionConstructor() !== null;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function mapSpeechError(errorCode: string): string {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone or speech-service permission was blocked (error: ' +
        errorCode +
        '). Check site microphone permissions and ensure you are on localhost or HTTPS, or type your complaint directly below.';
    case 'no-speech':
      return 'No speech was detected (error: no-speech). Make sure the correct microphone is active in Windows Sound Settings, try "Test Microphone" below, or type directly.';
    case 'audio-capture':
      return 'Could not capture audio from your microphone (error: audio-capture). Another app may be locking the mic or no input device is active.';
    case 'network':
      return 'Browser speech-to-text service could not be reached (error: network). Chrome/Edge send Web Speech audio to cloud speech servers — browsers that block this service (like Brave), VPNs/firewalls, or offline mode will stop recording immediately. You can still type, use Wispr Flow, or select a sample below.';
    case 'language-not-supported':
      return 'The selected language is not supported by your browser speech recognition engine (error: language-not-supported). Try English (India) or type directly.';
    case 'aborted':
      return 'Speech recognition was aborted before finishing (error: aborted). Try again or type directly below.';
    default:
      return `Speech recognition stopped unexpectedly (error: ${errorCode}). Please retry or type your complaint manually.`;
  }
}

export function stopSpeaking(): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore synthesis cancel errors
  }
}

export function speakText(
  text: string,
  options?: {
    enabled?: boolean;
    lang?: string;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  }
): boolean {
  if (options?.enabled === false) return false;
  if (!isSpeechSynthesisSupported()) return false;

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = options?.lang || 'en-IN';
    utterance.rate = 0.98;
    utterance.pitch = 1;
    if (options?.onStart) utterance.onstart = options.onStart;
    if (options?.onEnd) utterance.onend = options.onEnd;
    if (options?.onError) utterance.onerror = options.onError;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    options?.onError?.();
    return false;
  }
}

export function buildSubmissionSpokenMessage(ticketId: string): string {
  return `Your complaint has been successfully registered. Your reference number is ${ticketId}.`;
}

export function buildStatusSpokenMessage(
  ticketId: string,
  status: string,
  resolutionNote?: string
): string {
  const base = `Your complaint ${ticketId} is currently ${status}.`;
  if (resolutionNote && resolutionNote.trim()) {
    const cleanNote = resolutionNote.trim().replace(/[.!?]+$/, '');
    return `${base} Update from the administrator: ${cleanNote}.`;
  }
  return base;
}

export function extractTicketIdFromSpeech(transcript: string): string | null {
  const normalized = transcript
    .toUpperCase()
    .replace(/\bS\s*V\b/g, 'SV')
    .replace(/\s+/g, '')
    .replace(/[^A-Z0-9-]/g, '');

  const exactMatch = normalized.match(/SV-?(\d{4})-?(\d{4})/);
  if (exactMatch) {
    return `SV-${exactMatch[1]}-${exactMatch[2]}`;
  }

  // Fallback if user spoke only the trailing digits like "0001" or "20260001"
  const digitsOnly = transcript.replace(/\D/g, '');
  if (digitsOnly.length === 8 && digitsOnly.startsWith('202')) {
    return `SV-${digitsOnly.slice(0, 4)}-${digitsOnly.slice(4)}`;
  }
  if (digitsOnly.length >= 1 && digitsOnly.length <= 4) {
    return `SV-2026-${digitsOnly.padStart(4, '0')}`;
  }

  return null;
}
