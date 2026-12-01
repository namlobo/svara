import { Complaint, Session, User, UserSettings } from '../types';

export const STORAGE_KEYS = {
  USERS: 'svara_users',
  COMPLAINTS: 'svara_complaints',
  SESSION: 'svara_session',
  SETTINGS: 'svara_settings',
  DEMO_INITIALIZED: 'svara_demo_initialized',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

export interface StorageHealth {
  available: boolean;
  corruptedKeys: StorageKey[];
  error?: string;
}

export const DEFAULT_SETTINGS: UserSettings = {
  voiceResponsesEnabled: true,
  speechLanguage: 'en-IN',
  theme: 'light',
};

export function isStorageAvailable(): boolean {
  try {
    const testKey = '__svara_storage_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

function readJson<T>(key: StorageKey, fallback: T): { data: T; corrupted: boolean; error?: string } {
  if (!isStorageAvailable()) {
    return {
      data: fallback,
      corrupted: false,
      error: 'Browser localStorage is unavailable. Changes cannot be saved persistently.',
    };
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return { data: fallback, corrupted: false };
    }
    const parsed = JSON.parse(raw) as T;
    if (parsed === null || parsed === undefined) {
      return { data: fallback, corrupted: true, error: `Stored data for ${key} was empty or invalid.` };
    }
    return { data: parsed, corrupted: false };
  } catch {
    return {
      data: fallback,
      corrupted: true,
      error: `Stored data for ${key} is corrupted and could not be parsed.`,
    };
  }
}

function writeJson<T>(key: StorageKey, value: T): void {
  if (!isStorageAvailable()) {
    throw new Error('Browser localStorage is unavailable. Please enable site storage and try again.');
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error('Failed to save data to browser localStorage. Storage may be full or restricted.');
  }
}

export function getStorageHealth(): StorageHealth {
  if (!isStorageAvailable()) {
    return {
      available: false,
      corruptedKeys: [],
      error: 'Browser localStorage is unavailable. SVARA requires local storage to persist demo data.',
    };
  }

  const corruptedKeys: StorageKey[] = [];
  const usersCheck = readJson<User[]>(STORAGE_KEYS.USERS, []);
  if (usersCheck.corrupted || !Array.isArray(usersCheck.data)) {
    corruptedKeys.push(STORAGE_KEYS.USERS);
  }

  const complaintsCheck = readJson<Complaint[]>(STORAGE_KEYS.COMPLAINTS, []);
  if (complaintsCheck.corrupted || !Array.isArray(complaintsCheck.data)) {
    corruptedKeys.push(STORAGE_KEYS.COMPLAINTS);
  }

  const sessionRaw = window.localStorage.getItem(STORAGE_KEYS.SESSION);
  if (sessionRaw !== null) {
    const sessionCheck = readJson<Session | null>(STORAGE_KEYS.SESSION, null);
    if (sessionCheck.corrupted) {
      corruptedKeys.push(STORAGE_KEYS.SESSION);
    }
  }

  const settingsRaw = window.localStorage.getItem(STORAGE_KEYS.SETTINGS);
  if (settingsRaw !== null) {
    const settingsCheck = readJson<UserSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
    if (settingsCheck.corrupted) {
      corruptedKeys.push(STORAGE_KEYS.SETTINGS);
    }
  }

  return {
    available: true,
    corruptedKeys,
    error:
      corruptedKeys.length > 0
        ? `Invalid stored data detected in: ${corruptedKeys.join(', ')}. You can reset demo data in Profile & Settings.`
        : undefined,
  };
}

export function getStoredUsers(): User[] {
  const { data } = readJson<User[]>(STORAGE_KEYS.USERS, []);
  return Array.isArray(data) ? data : [];
}

export function saveStoredUsers(users: User[]): void {
  writeJson(STORAGE_KEYS.USERS, users);
}

export function getStoredComplaints(): Complaint[] {
  const { data } = readJson<Complaint[]>(STORAGE_KEYS.COMPLAINTS, []);
  return Array.isArray(data) ? data : [];
}

export function saveStoredComplaints(complaints: Complaint[]): void {
  writeJson(STORAGE_KEYS.COMPLAINTS, complaints);
}

export function getStoredSession(): Session | null {
  const { data } = readJson<Session | null>(STORAGE_KEYS.SESSION, null);
  if (!data || typeof data.userId !== 'string' || typeof data.email !== 'string') {
    return null;
  }
  return data;
}

export function saveStoredSession(session: Session | null): void {
  if (!isStorageAvailable()) {
    throw new Error('Browser localStorage is unavailable.');
  }
  if (session === null) {
    window.localStorage.removeItem(STORAGE_KEYS.SESSION);
    return;
  }
  writeJson(STORAGE_KEYS.SESSION, session);
}

export function getStoredSettings(): UserSettings {
  const { data } = readJson<Partial<UserSettings>>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  return {
    voiceResponsesEnabled:
      typeof data.voiceResponsesEnabled === 'boolean'
        ? data.voiceResponsesEnabled
        : DEFAULT_SETTINGS.voiceResponsesEnabled,
    speechLanguage:
      typeof data.speechLanguage === 'string' && data.speechLanguage.trim()
        ? data.speechLanguage
        : DEFAULT_SETTINGS.speechLanguage,
    theme: data.theme === 'high-contrast' ? 'high-contrast' : 'light',
  };
}

export function saveStoredSettings(settings: UserSettings): void {
  writeJson(STORAGE_KEYS.SETTINGS, settings);
}

export function isDemoInitializedFlag(): boolean {
  if (!isStorageAvailable()) return false;
  return window.localStorage.getItem(STORAGE_KEYS.DEMO_INITIALIZED) === 'true';
}

export function setDemoInitializedFlag(value: boolean): void {
  if (!isStorageAvailable()) return;
  if (value) {
    window.localStorage.setItem(STORAGE_KEYS.DEMO_INITIALIZED, 'true');
  } else {
    window.localStorage.removeItem(STORAGE_KEYS.DEMO_INITIALIZED);
  }
}
