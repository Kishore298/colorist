import {
  Bell,
  BellOff,
  ExternalLink,
  Film,
  FolderOpen,
  GitBranch,
  Home,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  SlidersHorizontal,
  User,
  X
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import RgbParadeMark from '../../components/RgbParadeMark.jsx';
import { useAdmin } from '../AdminContext.jsx';

const NAV_ITEMS = [
  { to: '/admin', end: true, label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/projects', label: 'Projects', icon: Film },
  { to: '/admin/look-lab', label: 'Look Lab', icon: SlidersHorizontal },
  { to: '/admin/showreels', label: 'Showreels & Home', icon: Home },
  { to: '/admin/about', label: 'About & Toolkit', icon: User },
  { to: '/admin/pipeline', label: 'Pipeline & Quotes', icon: GitBranch },
  { to: '/admin/enquiries', label: 'Enquiries', icon: Inbox },
  { to: '/admin/media', label: 'Media Library', icon: FolderOpen },
  { to: '/admin/settings', label: 'Site Settings', icon: Settings }
];

export default function AdminLayout() {
  const {
    user,
    logout,
    toasts,
    dismissToast,
    unreadEnquiries,
    socketConnected,
    pushEnabled,
    enablePushNotifications,
    disablePushNotifications
  } = useAdmin();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const navContent = (
    <nav className="space-y-1 p-4" aria-label="Admin navigation">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setMobileNavOpen(false)}
            className={({ isActive }) =>
              `flex items-center justify-between border px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'border-suite-accent/70 bg-suite-accent/15 text-suite-text'
                  : 'border-transparent text-suite-muted hover:border-suite-hairline hover:bg-suite-raised hover:text-suite-text'
              }`
            }
          >
            <span className="flex items-center gap-3">
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </span>
            {item.to === '/admin/enquiries' && unreadEnquiries > 0 ? (
              <span className="bg-suite-accent px-1.5 py-0.5 font-mono text-[10px] font-medium text-suite-bg">
                {unreadEnquiries}
              </span>
            ) : null}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-suite-bg text-suite-text">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-suite-hairline bg-suite-surface lg:flex">
        <div>
          <div className="flex h-16 items-center gap-3 border-b border-suite-hairline px-5">
            <RgbParadeMark />
            <div>
              <p className="font-display text-lg text-suite-text">Suite Admin</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-suite-muted">
                DI Portfolio CMS
              </p>
            </div>
          </div>
          {navContent}
        </div>

        <div className="space-y-3 border-t border-suite-hairline p-4">
          <div className="truncate font-mono text-[11px] text-suite-muted">
            {user?.email}
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              target="_blank"
              className="flex flex-1 items-center justify-center gap-1.5 border border-suite-hairline px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-suite-text hover:border-suite-accent"
            >
              <span>Public Site</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={logout}
              title="Sign out"
              aria-label="Sign out"
              className="inline-flex items-center justify-center border border-suite-hairline px-3 py-2 text-suite-muted hover:border-suite-paradeRed hover:text-suite-text"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-suite-hairline bg-suite-bg/90 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle admin menu"
              className="inline-flex h-9 w-9 items-center justify-center border border-suite-hairline bg-suite-surface lg:hidden"
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-suite-muted">
              <span
                className={`h-2 w-2 rounded-full ${
                  socketConnected ? 'bg-suite-paradeGreen' : 'bg-suite-muted/40'
                }`}
              />
              <span>{socketConnected ? 'Live Socket' : 'Offline'}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={pushEnabled ? disablePushNotifications : enablePushNotifications}
              className={`inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                pushEnabled
                  ? 'border-suite-accent/70 bg-suite-accent/15 text-suite-accent'
                  : 'border-suite-hairline bg-suite-surface text-suite-muted hover:text-suite-text'
              }`}
            >
              {pushEnabled ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">
                {pushEnabled ? 'Push Active' : 'Enable Push'}
              </span>
            </button>

            <Link
              to="/admin/enquiries"
              className="inline-flex items-center gap-2 border border-suite-hairline bg-suite-surface px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-suite-text hover:border-suite-accent"
            >
              <Inbox className="h-3.5 w-3.5" />
              <span>{unreadEnquiries} New</span>
            </Link>
          </div>
        </header>

        {/* Mobile nav drawer */}
        {mobileNavOpen ? (
          <div className="border-b border-suite-hairline bg-suite-surface lg:hidden">
            {navContent}
            <div className="flex items-center justify-between border-t border-suite-hairline px-4 py-3">
              <Link to="/" className="font-mono text-xs text-suite-accent">
                View Public Site
              </Link>
              <button
                type="button"
                onClick={logout}
                className="font-mono text-xs text-suite-muted"
              >
                Sign out
              </button>
            </div>
          </div>
        ) : null}

        <div className="flex-1 p-4 sm:p-8">
          <Outlet />
        </div>
      </div>

      {/* Toast stack */}
      <div
        aria-live="polite"
        className="fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-start justify-between gap-3 border bg-suite-raised p-4 shadow-xl ${
              toast.tone === 'error'
                ? 'border-suite-paradeRed/70'
                : toast.tone === 'accent'
                  ? 'border-suite-accent/70'
                  : 'border-suite-hairline'
            }`}
          >
            <div className="space-y-1">
              <p className="text-sm font-medium text-suite-text">{toast.title}</p>
              {toast.description ? (
                <p className="text-xs text-suite-muted">{toast.description}</p>
              ) : null}
              {toast.actionLabel && toast.onAction ? (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction();
                    dismissToast(toast.id);
                  }}
                  className="pt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-suite-accent hover:underline"
                >
                  {toast.actionLabel}
                </button>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-suite-muted hover:text-suite-text"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
