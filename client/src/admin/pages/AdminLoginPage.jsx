import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import RgbParadeMark from '../../components/RgbParadeMark.jsx';
import { useAdmin } from '../AdminContext.jsx';

export default function AdminLoginPage() {
  const { user, login, changePassword, addToast } = useAdmin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Forced first-login password change fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || 'Sign in failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForceChange = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      await changePassword(currentPassword, newPassword);
      addToast({ tone: 'accent', title: 'Password updated' });
    } catch (err) {
      setError(err.message || 'Unable to change password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Admin Login | Chittacang Vijayadas</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="flex min-h-screen items-center justify-center bg-suite-bg p-4">
        <div className="w-full max-w-md border border-suite-hairline bg-suite-surface p-8">
          <div className="mb-8 space-y-2">
            <div className="flex items-center gap-3">
              <RgbParadeMark />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-suite-muted">
                Grading Suite Control
              </span>
            </div>
            <h1 className="font-display text-3xl font-light text-suite-text">
              {user?.mustChangePassword ? 'Update initial password' : 'Admin Sign In'}
            </h1>
          </div>

          {user?.mustChangePassword ? (
            <form onSubmit={handleForceChange} className="space-y-4">
              <p className="text-xs leading-relaxed text-suite-muted">
                For security, please replace the initial seeded password before accessing
                the dashboard.
              </p>
              <div>
                <label className="suite-micro-label mb-1.5 block">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full border border-suite-hairline bg-suite-bg px-3.5 py-2.5 text-sm text-suite-text focus:border-suite-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="suite-micro-label mb-1.5 block">New Password (min 10 chars)</label>
                <input
                  type="password"
                  required
                  minLength={10}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border border-suite-hairline bg-suite-bg px-3.5 py-2.5 text-sm text-suite-text focus:border-suite-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="suite-micro-label mb-1.5 block">Confirm New Password</label>
                <input
                  type="password"
                  required
                  minLength={10}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full border border-suite-hairline bg-suite-bg px-3.5 py-2.5 text-sm text-suite-text focus:border-suite-accent focus:outline-none"
                />
              </div>

              {error ? (
                <p role="alert" className="font-mono text-xs text-suite-paradeRed">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="w-full border border-suite-accent bg-suite-accent/20 py-3 font-mono text-xs uppercase tracking-[0.2em] text-suite-text hover:bg-suite-accent/30 disabled:opacity-50"
              >
                {submitting ? 'Updating...' : 'Save password & continue'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label htmlFor="admin-email" className="suite-micro-label mb-1.5 block">
                  Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-suite-hairline bg-suite-bg px-3.5 py-2.5 text-sm text-suite-text focus:border-suite-accent focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="suite-micro-label mb-1.5 block">
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-suite-hairline bg-suite-bg px-3.5 py-2.5 text-sm text-suite-text focus:border-suite-accent focus:outline-none"
                />
              </div>

              {error ? (
                <p role="alert" className="font-mono text-xs text-suite-paradeRed">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="w-full border border-suite-accent bg-suite-accent/20 py-3 font-mono text-xs uppercase tracking-[0.2em] text-suite-text hover:bg-suite-accent/30 disabled:opacity-50"
              >
                {submitting ? 'Authenticating...' : 'Enter Suite Admin'}
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
