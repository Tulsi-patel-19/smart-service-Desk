import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.svg';
import { Icon } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import * as authService from '../services/authService';

export function AdminSetupPage() {
  const navigate = useNavigate();
  const { completeSession } = useAuth();

  const [checking, setChecking] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [setupKeyRequired, setSetupKeyRequired] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    setup_key: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkSetup() {
      try {
        const response = await authService.getSetupStatus();
        if (!active) return;

        setSetupRequired(Boolean(response?.data?.setupRequired));
        setSetupKeyRequired(Boolean(response?.data?.setupKeyRequired));
      } catch (err) {
        if (active) setError(err?.message || 'Unable to check admin setup status.');
      } finally {
        if (active) setChecking(false);
      }
    }

    checkSetup();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      setError('Password must be at least 8 characters and contain a letter and a number.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (setupKeyRequired && !form.setup_key.trim()) {
      setError('The admin setup key is required.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await authService.setupInitialAdmin({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        setup_key: form.setup_key,
      });

      const token = response?.data?.token;
      const user = response?.data?.user;

      if (!response?.success || !token || !user) {
        throw new Error(response?.message || 'Admin setup failed.');
      }

      completeSession(token, user);
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err?.message || 'Unable to create the administrator account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="mb-7 flex items-center gap-3">
          <img src={logo} alt="Smart Service Desk" className="h-9 w-9" />
          <span className="font-semibold text-slate-900">Smart Service Desk</span>
        </div>

        <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <Icon name="shield" className="h-5 w-5" />
        </div>

        <h1 className="text-2xl font-semibold text-slate-900">Initial admin setup</h1>
        <p className="mt-2 text-sm text-slate-500">
          Create the first administrator account for this Smart Service Desk installation.
        </p>

        {checking ? (
          <p className="mt-6 text-sm text-slate-500">Checking setup status...</p>
        ) : !setupRequired ? (
          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Initial admin setup has already been completed. Please sign in with an administrator account.
            <Link to="/login" className="mt-3 block font-semibold underline">Go to sign in</Link>
          </div>
        ) : (
          <>
            {error && (
              <div role="alert" className="mt-5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="admin-name" className="block text-sm font-medium text-slate-700">Full name</label>
                <input
                  id="admin-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label htmlFor="admin-email" className="block text-sm font-medium text-slate-700">Email address</label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              {setupKeyRequired && (
                <div>
                  <label htmlFor="admin-setup-key" className="block text-sm font-medium text-slate-700">Admin setup key</label>
                  <input
                    id="admin-setup-key"
                    type="password"
                    required
                    autoComplete="off"
                    value={form.setup_key}
                    onChange={(e) => setForm({ ...form, setup_key: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              )}

              <div>
                <label htmlFor="admin-password" className="block text-sm font-medium text-slate-700">Password</label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label htmlFor="admin-confirm" className="block text-sm font-medium text-slate-700">Confirm password</label>
                <input
                  id="admin-confirm"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {submitting ? 'Creating administrator...' : 'Create administrator'}
              </button>
            </form>
          </>
        )}

        <p className="mt-6 text-center text-sm text-slate-500">
          <Link to="/login" className="font-semibold text-indigo-600">Return to sign in</Link>
        </p>
      </div>
    </div>
  );
}