import {
  BarChart3,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Mic,
  Search,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { SvaraLogo } from './SvaraLogo';

interface NavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
}

export function Sidebar() {
  const { user, logout, addToast } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const citizenItems: NavItem[] = [
    { label: 'Dashboard', to: '/citizen', icon: LayoutDashboard, end: true },
    { label: 'Report an Issue', to: '/report', icon: Mic },
    { label: 'My Complaints', to: '/complaints', icon: FileText },
    { label: 'Track Complaint', to: '/track', icon: Search },
    { label: 'Profile', to: '/profile', icon: UserIcon },
  ];

  const adminItems: NavItem[] = [
    { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
    { label: 'All Complaints', to: '/admin/complaints', icon: ClipboardList },
    { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
    { label: 'Profile', to: '/profile', icon: UserIcon },
  ];

  const items = user.role === 'admin' ? adminItems : citizenItems;

  const handleLogout = () => {
    logout();
    addToast('info', 'You have been logged out.');
    navigate('/login');
  };

  const renderLinks = (onClickItem?: () => void) => (
    <nav className="flex flex-1 flex-col gap-1.5" aria-label="Workspace navigation">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClickItem}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-indigo-950 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-indigo-50/70 hover:text-indigo-950'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <Link to={user.role === 'admin' ? '/admin' : '/citizen'}>
          <SvaraLogo size="sm" />
        </Link>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold capitalize text-indigo-900">
            {user.role}
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-xl border border-slate-200 p-2 text-slate-700"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex w-72 max-w-[85vw] flex-col bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between pb-5 border-b border-slate-100">
              <SvaraLogo size="sm" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 mb-5 rounded-xl bg-slate-50 p-3">
              <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
              <span className="mt-2 inline-block rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold capitalize text-indigo-900">
                {user.role}
              </span>
            </div>

            {renderLinks(() => setMobileOpen(false))}

            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-700 transition hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-200/90 lg:bg-white lg:p-5">
        <Link to="/" className="pb-6 border-b border-slate-100">
          <SvaraLogo showTagline />
        </Link>

        <div className="mt-5 mb-6 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-semibold text-slate-900">
              {user.name}
            </p>
            <span className="shrink-0 rounded-full bg-indigo-950 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
              {user.role}
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs text-slate-500">{user.email}</p>
        </div>

        {renderLinks()}

        <div className="mt-6 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
