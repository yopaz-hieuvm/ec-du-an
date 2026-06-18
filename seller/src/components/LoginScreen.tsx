import type { FormEvent } from 'react';
import type { LoginResponse } from '../api/auth';

interface LoginScreenProps {
  apiBaseUrl: string;
  email: string;
  password: string;
  isSubmitting: boolean;
  errorMessage: string;
  successMessage: string;
  tokenInfo: LoginResponse | null;
  onChangeEmail: (v: string) => void;
  onChangePassword: (v: string) => void;
  onSubmit: () => void;
}

export default function LoginScreen({
  apiBaseUrl,
  email,
  password,
  isSubmitting,
  errorMessage,
  successMessage,
  tokenInfo,
  onChangeEmail,
  onChangePassword,
  onSubmit,
}: LoginScreenProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <section className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-white/30 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 text-slate-50 shadow-soft">
        {/* Glow effects */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <span
            className="absolute rounded-full"
            style={{
              width: 220, height: 220, top: -60, left: -40,
              background: 'radial-gradient(circle, rgba(249,115,22,0.7), transparent 60%)',
              filter: 'blur(70px)', opacity: 0.35,
            }}
          />
          <span
            className="absolute rounded-full"
            style={{
              width: 200, height: 200, bottom: -50, right: -30,
              background: 'radial-gradient(circle, rgba(234,88,12,0.6), transparent 60%)',
              filter: 'blur(70px)', opacity: 0.35,
            }}
          />
        </div>

        <div className="relative space-y-6 p-8 sm:p-10">
          <header className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 font-bold text-white shadow-lg shadow-brand-900/30">
                S
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-100">
                  Seller Portal
                </p>
                <h1 className="text-2xl font-semibold text-white sm:text-3xl">Sign in to your store</h1>
              </div>
            </div>
            <p className="text-sm text-slate-300">
              API base URL:{' '}
              <code className="rounded bg-white/10 px-2 py-1 font-mono text-brand-100">{apiBaseUrl}</code>
            </p>
          </header>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <label className="block space-y-2">
              <span className="text-sm font-semibold text-slate-200">Email</span>
              <input
                value={email}
                type="email"
                name="email"
                autoComplete="email"
                required
                placeholder="seller@example.com"
                className="w-full rounded-xl border border-white/10 bg-white/10 px-3 py-3 text-slate-100 placeholder:text-slate-400 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
                onChange={(e) => onChangeEmail(e.target.value)}
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-semibold text-slate-200">Password</span>
              <input
                value={password}
                type="password"
                name="password"
                autoComplete="current-password"
                required
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/10 bg-white/10 px-3 py-3 text-slate-100 placeholder:text-slate-400 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
                onChange={(e) => onChangePassword(e.target.value)}
              />
            </label>

            <button
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-500 to-brand-700 px-4 py-3 text-base font-semibold text-white shadow-lg shadow-brand-900/30 transition hover:shadow-brand-900/45 focus:outline-none focus:ring-2 focus:ring-brand-500/60 disabled:cursor-not-allowed disabled:opacity-70"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {errorMessage && (
            <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-100" role="alert">
              {errorMessage}
            </p>
          )}
          {successMessage && (
            <p className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-100">
              {successMessage}
            </p>
          )}

          {tokenInfo && (
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-100">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-300">Token details</p>
              <dl className="space-y-2">
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-slate-400">Type</dt>
                  <dd className="text-right font-semibold text-white">{tokenInfo.token_type}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-slate-400">Access token</dt>
                  <dd className="w-60 text-right font-mono text-xs text-slate-100 sm:w-72">{tokenInfo.access_token}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="text-slate-400">Expires in</dt>
                  <dd className="text-right font-semibold text-white">{tokenInfo.expires_in} seconds</dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
