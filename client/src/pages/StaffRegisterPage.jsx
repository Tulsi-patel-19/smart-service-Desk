import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import logo from '../assets/logo.svg';
import { Icon } from '../components/Icons';
import { useAuth } from '../context/AuthContext';
import * as authService from '../services/authService';

export function StaffRegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { completeSession } = useAuth();

  const token = searchParams.get('token') || '';

  const [inviteEmail, setInviteEmail] = useState('');
  const [checking, setChecking] = useState(true);
  const [inviteError, setInviteError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function verifyInvitation() {
      if (!token) {
        setInviteError('The invitation token is missing. Please use the invitation link provided by your administrator.');
        setChecking(false);
        return;
      }

      try {
        const response = await authService.verifyStaffInvite(token);
        if (!active) return;

        const email = response?.data?.email;
        if (!response?.success || !email) {
          throw new Error('This invitation is invalid.');
        }

        setInviteEmail(email);
        setForm((prev) => ({ ...prev, email }));
      } catch (err) {
        if (active) {
          setInviteError(err?.message || 'Unable to verify this staff invitation.');
        }
      } finally {
        if (active) setChecking(false);
      }
    }

    verifyInvitation();
    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }

    if (form.email.trim().toLowerCase() !== inviteEmail.toLowerCase()) {
      setError('Your email must match the email address assigned to this invitation.');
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

    setSubmitting(true);
    try {
      const response = await authService.registerStaff({
        token,
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      const user = response?.data?.user;
      const authToken = response?.data?.token;

      if (!response?.success || !user || !authToken) {
        throw new Error(response?.message || 'Staff registration failed.');
      }

      completeSession(authToken, user);
      navigate('/staff/dashboard', { replace: true });
    } catch (err) {
      setError(err?.message || 'Unable to complete staff registration.');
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

        <h1 className="text-2xl font-semibold text-slate-900">Staff registration</h1>
        <p className="mt-2 text-sm text-slate-500">
          Complete your registration using the invitation sent by your administrator.
        </p>

        {checking ? (
          <div className="mt-7 flex items-center gap-2 text-sm text-slate-500">
            <Icon name="spinner" className="h-4 w-4" />
            Verifying invitation...
          </div>
        ) : inviteError ? (
          <div role="alert" className="mt-6 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {inviteError}
          </div>
        ) : (
          <>
            <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
              Invitation verified. Staff account will be created for <strong>{inviteEmail}</strong>.
            </div>

            {error && (
              <div role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="staff-name" className="block text-sm font-medium text-slate-700">Full name</label>
                <input
                  id="staff-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  placeholder="Your full name"
                />
              </div>

              <div>
                <label htmlFor="staff-email" className="block text-sm font-medium text-slate-700">Invited email</label>
                <input
                  id="staff-email"
                  type="email"
                  readOnly
                  value={form.email}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600"
                />
              </div>

              <div>
                <label htmlFor="staff-password" className="block text-sm font-medium text-slate-700">Password</label>
                <input
                  id="staff-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  placeholder="At least 8 characters"
                />
              </div>

              <div>
                <label htmlFor="staff-confirm" className="block text-sm font-medium text-slate-700">Confirm password</label>
                <input
                  id="staff-confirm"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                  placeholder="Re-enter password"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {submitting ? 'Creating account...' : 'Complete staff registration'}
                {!submitting && <Icon name="arrowRight" className="h-4 w-4" />}
              </button>
            </form>
          </>
        )}

        <p className="mt-6 text-center text-sm text-slate-500">
          Already registered? <Link to="/login" className="font-semibold text-indigo-600">Sign in</Link>
        </p>
      </div>
    </div>
  );
}