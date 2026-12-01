import { AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sidebar } from './Sidebar';

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { storageHealth } = useAuth();

  return (
    <div className="min-h-screen bg-[#F8FAFC] lg:flex">
      <Sidebar />
      <main className="flex-1 min-w-0">
        {(!storageHealth.available || storageHealth.error) && (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 sm:px-6">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
                <span>{storageHealth.error}</span>
              </div>
              {storageHealth.available && (
                <Link
                  to="/profile"
                  className="shrink-0 font-semibold text-amber-900 underline"
                >
                  Open Settings
                </Link>
              )}
            </div>
          </div>
        )}
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
