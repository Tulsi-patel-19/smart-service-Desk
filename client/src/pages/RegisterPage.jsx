import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.svg';
import { Icon } from '../components/Icons';
import { useAuth } from '../context/AuthContext';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RegisterPage() {
  const navigate = useNavigate();
  const { register, completeSession } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successResult, setSuccessResult] = useState(null);

  const updateField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (apiError) setApiError('');
  };

  const passwordChecks = {
    length: form.password.length >= 8,
    letter: /[A-Za-z]/.test(form.password),
    number: /\d/.test(form.password),
  };

  const validate = () => {
    const errors = {};
    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();

    if (!trimmedName) {
      errors.name = 'Full name is required.';
    } else if (trimmedName.length < 2) {
      errors.name = 'Full name must be at least 2 characters.';
    }

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!form.password) {
      errors.password = 'Password is required.';
    } else if (!passwordChecks.length || !passwordChecks.letter || !passwordChecks.number) {
      errors.password = 'Password must be at least 8 characters and include a letter and a number.';
    }

    if (!form.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (form.password !== form.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      // Never send a role field from public registration; backend creates an employee account.
      const result = await register(
        {
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        },
        { deferSession: true }
      );
      setSuccessResult(result);
    } catch (error) {
      setApiError(error?.message || 'Unable to create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleContinue = () => {
    if (successResult?.token && successResult?.user) {
      completeSession(successResult.token, successResult.user);
      navigate('/dashboard', { replace: true });
      return;
    }
    navigate('/login', { replace: true });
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
            Employee Self-Service Portal
          </p>
          <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-tight">
            Create your account to submit and track support requests.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Get instant ticket updates, communicate directly with IT specialists, and stay informed from submission to resolution.
          </p>

          <ul className="mt-8 space-y-3 border-t border-white/10 pt-6 text-sm text-slate-300">
            <li className="flex items-center gap-2.5">
              <Icon name="checkCircle" className="h-4 w-4 shrink-0 text-emerald-400" />
              New public accounts are provisioned with the Employee role
            </li>
            <li className="flex items-center gap-2.5">
              <Icon name="checkCircle" className="h-4 w-4 shrink-0 text-emerald-400" />
              Elevated staff or admin access is managed internally
            </li>
          </ul>
        </div>

        <p className="relative text-xs text-slate-400">
          Smart Service Desk · Role-based workspace for admins, staff, and employees.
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

          {successResult ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-7 text-center shadow-xs">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                <Icon name="checkCircle" className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-xl font-semibold tracking-tight text-slate-900">
                Account created
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                {successResult.message || 'Your employee account has been registered successfully.'}
              </p>
              <button
                type="button"
                onClick={handleContinue}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
              >
                {successResult.token && successResult.user ? 'Continue to Dashboard' : 'Go to Sign In'}
                <Icon name="arrowRight" className="h-4 w-4" />
              </button>
              {successResult.token && successResult.user ? (
                <Link
                  to="/login"
                  className="mt-3 inline-block text-xs font-medium text-slate-500 hover:text-slate-700"
                >
                  Return to sign in
                </Link>
              ) : null}
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                Create an account
              </h2>
              <p className="mt-1.5 text-sm text-slate-500">
                Register as an employee to access the service desk.
              </p>

              {apiError ? (
                <div
                  role="alert"
                  className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-700"
                >
                  <Icon name="alertCircle" className="mt-0.5 h-4 w-4 shrink-0" />
                  <p className="leading-relaxed">{apiError}</p>
                </div>
              ) : null}

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                <div>
                  <label htmlFor="register-name" className="block text-sm font-medium text-slate-700">
                    Full name
                  </label>
                  <div className="relative mt-1.5">
                    <Icon
                      name="user"
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="register-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={form.name}
                      onChange={updateField('name')}
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={fieldErrors.name ? 'register-name-error' : undefined}
                      placeholder="Alex Johnson"
                      className={`w-full rounded-lg border bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        fieldErrors.name
                          ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                          : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                    />
                  </div>
                  {fieldErrors.name ? (
                    <p id="register-name-error" className="mt-1.5 text-xs font-medium text-rose-600">
                      {fieldErrors.name}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label htmlFor="register-email" className="block text-sm font-medium text-slate-700">
                    Email address
                  </label>
                  <div className="relative mt-1.5">
                    <Icon
                      name="mail"
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="register-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={updateField('email')}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
                      placeholder="you@company.com"
                      className={`w-full rounded-lg border bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        fieldErrors.email
                          ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                          : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                    />
                  </div>
                  {fieldErrors.email ? (
                    <p id="register-email-error" className="mt-1.5 text-xs font-medium text-rose-600">
                      {fieldErrors.email}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="register-password"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <Icon
                      name="lock"
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="register-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={form.password}
                      onChange={updateField('password')}
                      aria-invalid={Boolean(fieldErrors.password)}
                      aria-describedby={
                        fieldErrors.password ? 'register-password-error' : 'password-requirements'
                      }
                      placeholder="Create a password"
                      className={`w-full rounded-lg border bg-white py-2.5 pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        fieldErrors.password
                          ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                          : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 transition-colors hover:text-slate-600"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      <Icon name={showPassword ? 'eyeOff' : 'eye'} className="h-4 w-4" />
                    </button>
                  </div>

                  <ul id="password-requirements" className="mt-2 space-y-1 text-[11px]">
                    <li className={passwordChecks.length ? 'text-emerald-600' : 'text-slate-400'}>
                      {passwordChecks.length ? '✓' : '•'} At least 8 characters
                    </li>
                    <li className={passwordChecks.letter ? 'text-emerald-600' : 'text-slate-400'}>
                      {passwordChecks.letter ? '✓' : '•'} Contains at least one letter
                    </li>
                    <li className={passwordChecks.number ? 'text-emerald-600' : 'text-slate-400'}>
                      {passwordChecks.number ? '✓' : '•'} Contains at least one number
                    </li>
                  </ul>

                  {fieldErrors.password ? (
                    <p
                      id="register-password-error"
                      className="mt-1.5 text-xs font-medium text-rose-600"
                    >
                      {fieldErrors.password}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="register-confirm-password"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Confirm password
                  </label>
                  <div className="relative mt-1.5">
                    <Icon
                      name="lock"
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="register-confirm-password"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={form.confirmPassword}
                      onChange={updateField('confirmPassword')}
                      aria-invalid={Boolean(fieldErrors.confirmPassword)}
                      aria-describedby={
                        fieldErrors.confirmPassword ? 'register-confirm-error' : undefined
                      }
                      placeholder="Re-enter your password"
                      className={`w-full rounded-lg border bg-white py-2.5 pl-9 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                        fieldErrors.confirmPassword
                          ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                          : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 transition-colors hover:text-slate-600"
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      <Icon name={showConfirmPassword ? 'eyeOff' : 'eye'} className="h-4 w-4" />
                    </button>
                  </div>
                  {fieldErrors.confirmPassword ? (
                    <p
                      id="register-confirm-error"
                      className="mt-1.5 text-xs font-medium text-rose-600"
                    >
                      {fieldErrors.confirmPassword}
                    </p>
                  ) : null}
                </div>

                <div className="rounded-lg border border-slate-200/80 bg-slate-100/70 px-3 py-2 text-xs text-slate-600">
                  Account role: <span className="font-semibold text-slate-800">Employee</span> (assigned automatically on registration)
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {submitting ? (
                    <>
                      <Icon name="spinner" className="h-4 w-4" strokeWidth={2} />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create Account
                      <Icon name="arrowRight" className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-500">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
