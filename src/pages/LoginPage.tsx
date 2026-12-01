import { AlertCircle, Eye, EyeOff, LogIn, UserCheck } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { SvaraLogo } from '../components/SvaraLogo';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { user, login, addToast } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) {
    return (
      <Navigate
        to={user.role === 'admin' ? '/admin' : '/citizen'}
        replace
      />
    );
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const result = login(email, password);
    if (!result.success || !result.user) {
      setError(result.error || 'Unable to sign in.');
      return;
    }

    addToast('success', `Welcome back, ${result.user.name}.`);
    if (result.user.role === 'admin') {
      navigate(from && from.startsWith('/admin') ? from : '/admin', {
        replace: true,
      });
    } else {
      navigate(from && !from.startsWith('/admin') ? from : '/citizen', {
        replace: true,
      });
    }
  };

  const fillDemoCredentials = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Navbar />

      <main className="mx-auto flex max-w-6xl flex-col items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="inline-flex justify-center">
              <SvaraLogo size="lg" />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
              Sign in to SVARA
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Report neighbourhood issues or manage civic updates.
            </p>
          </div>

          <div className="svara-card p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-medium text-slate-700"
                >
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="citizen@svara.demo"
                  className="svara-input mt-1.5"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="svara-input pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-700"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button type="submit" className="svara-btn-primary w-full py-3">
                <LogIn className="h-4 w-4" />
                Login
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-600">
              New to SVARA?{' '}
              <Link
                to="/register"
                className="font-semibold text-blue-600 hover:text-blue-700"
              >
                Create a citizen account
              </Link>
            </p>
          </div>

          {/* Demo Accounts Box */}
          <div className="svara-card border-indigo-200 bg-indigo-50/50 p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-950">
              <UserCheck className="h-4 w-4 text-blue-600" />
              Demo accounts (Click to fill)
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => fillDemoCredentials('citizen@svara.demo', 'Citizen123!')}
                className="rounded-xl border border-indigo-200 bg-white p-3 text-left transition hover:border-blue-500 hover:shadow-sm"
              >
                <span className="text-xs font-bold uppercase text-blue-700">
                  Citizen
                </span>
                <p className="mt-1 text-xs font-medium text-slate-900">
                  citizen@svara.demo
                </p>
                <p className="font-mono text-[11px] text-slate-500">
                  Citizen123!
                </p>
              </button>

              <button
                type="button"
                onClick={() => fillDemoCredentials('admin@svara.demo', 'Admin123!')}
                className="rounded-xl border border-indigo-200 bg-white p-3 text-left transition hover:border-blue-500 hover:shadow-sm"
              >
                <span className="text-xs font-bold uppercase text-indigo-950">
                  Admin
                </span>
                <p className="mt-1 text-xs font-medium text-slate-900">
                  admin@svara.demo
                </p>
                <p className="font-mono text-[11px] text-slate-500">
                  Admin123!
                </p>
              </button>
            </div>
            <p className="mt-3 text-[11px] text-slate-500">
              Authentication is simulated locally in your browser for demonstration only.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
