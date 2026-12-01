import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Mail,
  RotateCcw,
  Shield,
  User as UserIcon,
  Volume2,
} from 'lucide-react';
import { FormEvent, useState } from 'react';
import { AppLayout } from '../components/AppLayout';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useAuth } from '../context/AuthContext';
import { SPEECH_LANGUAGE_OPTIONS } from '../lib/speech';

export function ProfilePage() {
  const {
    user,
    settings,
    updateProfileName,
    updateSettings,
    resetDemo,
    addToast,
  } = useAuth();

  const [displayName, setDisplayName] = useState(user?.name || '');
  const [nameError, setNameError] = useState<string | null>(null);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  if (!user) return null;

  const handleSaveName = (e: FormEvent) => {
    e.preventDefault();
    setNameError(null);
    const result = updateProfileName(displayName);
    if (!result.success) {
      setNameError(result.error || 'Could not update display name.');
      return;
    }
    addToast('success', 'Display name updated.');
  };

  const handleConfirmReset = () => {
    try {
      const result = resetDemo();
      setResetDialogOpen(false);
      addToast(
        'success',
        `Demo data reset. Preserved ${result.preservedUserCount} custom user(s) and ${result.preservedComplaintCount} custom complaint(s).`
      );
    } catch (err) {
      setResetDialogOpen(false);
      addToast(
        'error',
        err instanceof Error ? err.message : 'Failed to reset demo data.'
      );
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Profile &amp; Settings
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your account information, voice preferences, and prototype demo data.
          </p>
        </div>

        {/* Account Information */}
        <section className="svara-card p-6 space-y-5">
          <h2 className="text-lg font-semibold text-slate-900">Account Details</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <UserIcon className="h-3.5 w-3.5" />
                Name
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900">{user.name}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <Mail className="h-3.5 w-3.5" />
                Email
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900">{user.email}</p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <Shield className="h-3.5 w-3.5" />
                Role
              </div>
              <p className="mt-1 text-sm font-semibold capitalize text-indigo-950">
                {user.role}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <Calendar className="h-3.5 w-3.5" />
                Account Created
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {new Date(user.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
            </div>
          </div>

          {user.role === 'citizen' && (
            <form
              onSubmit={handleSaveName}
              className="border-t border-slate-100 pt-5 space-y-3"
              noValidate
            >
              <label
                htmlFor="profile-display-name"
                className="block text-sm font-medium text-slate-700"
              >
                Edit Display Name
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  id="profile-display-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="svara-input flex-1"
                />
                <button type="submit" className="svara-btn-primary">
                  <CheckCircle2 className="h-4 w-4" />
                  Save Name
                </button>
              </div>
              {nameError && (
                <p className="text-xs font-medium text-red-700">{nameError}</p>
              )}
            </form>
          )}
        </section>

        {/* Voice & Accessibility Settings */}
        <section className="svara-card p-6 space-y-5">
          <div className="flex items-center gap-2">
            <Volume2 className="h-5 w-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-slate-900">
              Voice &amp; Accessibility Settings
            </h2>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Voice Responses (Text-to-Speech)
              </p>
              <p className="text-xs text-slate-600">
                Automatically speak ticket confirmation and status responses when available.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.voiceResponsesEnabled}
              onClick={() => {
                const next = !settings.voiceResponsesEnabled;
                updateSettings({ voiceResponsesEnabled: next });
                addToast(
                  'info',
                  `Voice responses ${next ? 'enabled' : 'disabled'}.`
                );
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
                settings.voiceResponsesEnabled ? 'bg-blue-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                  settings.voiceResponsesEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="settings-language"
                className="block text-sm font-medium text-slate-700"
              >
                Default Speech Recognition Language
              </label>
              <select
                id="settings-language"
                value={settings.speechLanguage}
                onChange={(e) => {
                  updateSettings({ speechLanguage: e.target.value });
                  addToast('info', 'Default speech language updated.');
                }}
                className="svara-input mt-1.5"
              >
                {SPEECH_LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label} ({opt.nativeLabel})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="settings-theme"
                className="block text-sm font-medium text-slate-700"
              >
                Interface Contrast Theme
              </label>
              <select
                id="settings-theme"
                value={settings.theme}
                onChange={(e) => {
                  updateSettings({
                    theme: e.target.value as 'light' | 'high-contrast',
                  });
                  addToast('info', 'Display contrast theme updated.');
                }}
                className="svara-input mt-1.5"
              >
                <option value="light">Standard Light</option>
                <option value="high-contrast">High Contrast Borders</option>
              </select>
            </div>
          </div>
        </section>

        {/* Demo Data Management & Prototype Limitations */}
        <section className="svara-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Prototype Demo Data
              </h2>
              <p className="text-xs text-slate-600">
                Restore the initial 5 seeded demo complaints and demo accounts while preserving newly registered user data.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setResetDialogOpen(true)}
              className="svara-btn-secondary"
            >
              <RotateCcw className="h-4 w-4 text-amber-700" />
              Reset Demo Data
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 space-y-1.5">
            <p className="flex items-center gap-1.5 font-semibold text-slate-800">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
              Known Prototype Limitations &amp; Privacy Notice
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>All data is stored locally in your browser via localStorage and does not sync across devices.</li>
              <li>Authentication and admin status updates are simulated for demonstration only.</li>
              <li>Complaints are not transmitted to municipal or government authorities.</li>
              <li>Raw audio recordings are never stored — only text transcripts and structured complaint fields.</li>
            </ul>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={resetDialogOpen}
        title="Reset Demo Data?"
        description="This will restore the seeded demo accounts and the 5 sample complaints to their original state. Newly registered accounts and their non-demo complaints will be preserved."
        confirmLabel="Yes, Reset Demo Data"
        variant="danger"
        onConfirm={handleConfirmReset}
        onCancel={() => setResetDialogOpen(false)}
      />
    </AppLayout>
  );
}
