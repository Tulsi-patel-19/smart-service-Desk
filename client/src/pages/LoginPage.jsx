import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.svg';
import { Icon } from '../components/Icons';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('aarav.mehta@smartdesk.io');
  const [password, setPassword] = useState('••••••••••••');
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    // Mock login transition only — no real authentication or API call.
    setTimeout(() => {
      navigate('/dashboard');
    }, 300);
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 lg:flex-row">
      {/* Left branding panel */}
      <div className="relative hidden overflow-hidden bg-slate-900 p-12 text-white lg:flex lg:w-1/2 lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(99,102,241,0.35),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(56,189,248,0.2),transparent_50%)]"
          aria-hidden="true"
        />

        <div className="relative flex items-center gap-3">
          <img src={logo} alt="Smart Service Desk logo" className="h-9 w-9" />
          <span className="text-base font-semibold tracking-tight">Smart Service Desk</span>
        </div>

        <div className="relative max-w-md">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-indigo-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Support Operations Platform
          </p>
          <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-tight">
            Resolve requests faster with clear triage and SLA visibility.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            A unified workspace for IT and operations teams to track incoming tickets, prioritize urgent incidents, and keep every requester informed.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
            <div>
              <p className="text-2xl font-semibold tabular-nums">18m</p>
              <p className="mt-0.5 text-xs text-slate-400">Avg. response</p>
            </div>
            <div>
              <p className="text-2xl font-semibold tabular-nums">98.4%</p>
              <p className="mt-0.5 text-xs text-slate-400">SLA compliance</p>
            </div>
            <div>
              <p className="text-2xl font-semibold tabular-nums">24/7</p>
              <p className="mt-0.5 text-xs text-slate-400">Queue triage</p>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-slate-400">
          Frontend prototype — authentication will be integrated with the backend service.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <img src={logo} alt="Smart Service Desk logo" className="h-9 w-9" />
            <span className="text-base font-semibold tracking-tight text-slate-900">
              Smart Service Desk
            </span>
          </div>

          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
            Sign in to your workspace
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            Enter any credentials to preview the service desk dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-slate-700">
                Work email
              </label>
              <div className="relative mt-1.5">
                <Icon
                  name="mail"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <span className="text-xs font-medium text-indigo-600">Demo mode</span>
              </div>
              <div className="relative mt-1.5">
                <Icon
                  name="lock"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Remember this device
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:opacity-70"
            >
              {submitting ? 'Entering workspace...' : 'Sign In'}
              {!submitting ? <Icon name="arrowRight" className="h-4 w-4" /> : null}
            </button>
          </form>

          <div className="mt-6 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-xs text-amber-800">
            <strong className="font-semibold">UI Preview:</strong> No real authentication is connected yet. Submitting takes you directly to the mock dashboard.
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">
            Want to jump straight in?{' '}
            <Link to="/dashboard" className="font-semibold text-indigo-600 hover:text-indigo-700">
              Open Dashboard
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
