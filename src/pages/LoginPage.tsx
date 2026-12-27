import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarBlank,
  ChalkboardTeacher,
  CheckCircle,
  EnvelopeSimple,
  Eye,
  EyeSlash,
  Key,
  LockKey,
  ShieldCheck,
  Student,
} from '@phosphor-icons/react';
import { AcadVaultLogo } from '@/components/AcadVaultLogo';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ProgressRing } from '@/components/ui/progress-ring';
import { getHomePathForRole } from '@/components/layout/ProtectedRoute';
import { useAuth } from '@/hooks/useAuth';

const DEMO_ACCOUNTS = [
  {
    role: 'Admin',
    name: 'Dr. Fatima Bello',
    email: 'admin@acadvault.edu',
    password: 'password123',
    pill: 'bg-indigo-50 text-indigo-600',
    icon: ShieldCheck,
  },
  {
    role: 'Lecturer',
    name: 'Dr. Chinedu Okafor',
    email: 'chinedu.okafor@acadvault.edu',
    password: 'password123',
    pill: 'bg-amber-50 text-amber-600',
    icon: ChalkboardTeacher,
  },
  {
    role: 'Student',
    name: 'Adebayo Samuel',
    email: 'student1@acadvault.edu',
    password: 'password123',
    pill: 'bg-emerald-50 text-emerald-600',
    icon: Student,
  },
];

export function LoginPage() {
  const { login, logoutMessage, clearLogoutMessage } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    clearLogoutMessage();
    setSubmitting(true);
    try {
      const profile = await login(email, password);
      navigate(getHomePathForRole(profile.role), { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetSent(true);
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-12">
      {/* Left Side: Clean Minimalist Sign-In Form */}
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:col-span-6 lg:px-16 xl:px-24">
        <AcadVaultLogo size="lg" subtitle="Department of Computer Science" />

        <div className="mx-auto my-10 w-full max-w-[400px] space-y-6">
          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Sign in with your university email to access your academic portal.
            </p>
          </div>

          {logoutMessage && <Alert variant="warning">{logoutMessage}</Alert>}
          {error && <Alert variant="error">{error}</Alert>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-semibold text-slate-700">
                Email Address
              </Label>
              <div className="relative">
                <EnvelopeSimple
                  weight="duotone"
                  className="pointer-events-none absolute left-3.5 top-3 h-[18px] w-[18px] text-slate-400"
                />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="name@acadvault.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-xs font-semibold text-slate-700">
                  Password
                </Label>
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email);
                    setResetSent(false);
                    setForgotOpen(true);
                  }}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <LockKey
                  weight="duotone"
                  className="pointer-events-none absolute left-3.5 top-3 h-[18px] w-[18px] text-slate-400"
                />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-3 rounded-md p-0.5 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeSlash className="h-[18px] w-[18px]" weight="duotone" />
                  ) : (
                    <Eye className="h-[18px] w-[18px]" weight="duotone" />
                  )}
                </button>
              </div>
            </div>

            <Button type="submit" size="lg" className="mt-2 w-full" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Sign in to AcadVault'}
              {!submitting && <ArrowRight className="h-4 w-4" weight="bold" />}
            </Button>
          </form>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-slate-200/80" />
            </div>
            <div className="relative flex justify-center text-[11px] font-semibold uppercase tracking-wider">
              <span className="bg-white px-3 text-slate-400">Quick Demo Access</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((acc) => {
              const Icon = acc.icon;
              const isSelected = email.toLowerCase() === acc.email.toLowerCase();
              return (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => fillDemo(acc.email, acc.password)}
                  className={`flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-center transition-all ${
                    isSelected
                      ? 'border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/15'
                      : 'border-slate-200/80 bg-slate-50/50 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${acc.pill}`}>
                    <Icon className="h-5 w-5" weight="duotone" />
                  </div>
                  <span className="text-xs font-bold text-slate-900">{acc.role}</span>
                  <span className="line-clamp-1 text-[10px] text-slate-500">{acc.name}</span>
                </button>
              );
            })}
          </div>
          <p className="text-center text-[11px] text-slate-400">
            All demo accounts use password{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">password123</code>
          </p>
        </div>

        <p className="text-xs text-slate-400">
          © 2026 AcadVault · Departmental Academic Records System
        </p>
      </div>

      {/* Right Side: Inset Visual Showcase Panel */}
      <div className="hidden p-4 lg:col-span-6 lg:flex">
        <div className="relative flex w-full flex-col justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#13112B] via-[#262063] to-[#4F46E5] p-10 text-white xl:p-12">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-fuchsia-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl" />

          <div className="relative flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-indigo-100 ring-1 ring-white/15 backdrop-blur-md">
              <CalendarBlank className="h-3.5 w-3.5 text-indigo-200" weight="duotone" />
              2026/2027 Academic Session
            </span>
            <span className="text-xs font-medium text-indigo-200/80">Role-Based Portal</span>
          </div>

          <div className="relative mx-auto my-8 w-full max-w-md space-y-4">
            <div className="rounded-3xl bg-white/95 p-5 text-slate-900 shadow-2xl shadow-indigo-950/40 backdrop-blur-md">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                    Published &amp; Verified
                  </span>
                  <p className="mt-2.5 font-display text-lg font-bold text-slate-900">
                    Academic Standing
                  </p>
                  <p className="text-xs text-slate-500">First Class Honours · 2026/2027</p>
                  <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <CheckCircle className="h-4 w-4 text-emerald-500" weight="duotone" />
                    PDF Result Statement Ready
                  </div>
                </div>
                <ProgressRing
                  value={90}
                  size={104}
                  strokeWidth={9}
                  label="4.52"
                  sublabel="/ 5.00"
                  trackClassName="stroke-indigo-100"
                  indicatorClassName="stroke-indigo-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                <p className="text-[11px] font-medium text-indigo-200">Recent Grades</p>
                <div className="mt-2.5 space-y-2">
                  {[
                    { code: 'CSC 301', score: '82', grade: 'A' },
                    { code: 'CSC 303', score: '76', grade: 'A' },
                    { code: 'CSC 305', score: '68', grade: 'B' },
                  ].map((c) => (
                    <div key={c.code} className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-white">{c.code}</span>
                      <span className="rounded-md bg-white/15 px-2 py-0.5 font-semibold text-emerald-300">
                        {c.grade} · {c.score}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                <div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-300">
                    <ShieldCheck className="h-5 w-5" weight="duotone" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-white">Audit Protected</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-indigo-200">
                    Every score entry &amp; lock is logged with user &amp; timestamp.
                  </p>
                </div>
                <p className="mt-3 font-mono text-[10px] text-indigo-200/80">
                  15-min idle timeout active
                </p>
              </div>
            </div>
          </div>

          <div className="relative space-y-2">
            <h2 className="font-display text-2xl font-bold leading-snug text-white">
              Transparent results for students. Effortless grading for lecturers.
            </h2>
            <p className="max-w-md text-xs leading-relaxed text-indigo-200/90">
              Strict separation of duties ensures lecturers score assigned courses, admins publish
              &amp; lock results, and students view only their own verified records.
            </p>
          </div>
        </div>
      </div>

      {/* Forgot Password Dialog */}
      <Dialog
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Password"
        description="Enter your registered departmental email to receive a password reset link."
      >
        {resetSent ? (
          <div className="space-y-4">
            <Alert variant="success">
              If an account exists for <strong>{resetEmail}</strong>, a password reset link has been
              sent. (Prototype mode: no email is dispatched.)
            </Alert>
            <div className="flex justify-end">
              <Button onClick={() => setForgotOpen(false)}>Back to Sign In</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="reset-email">Departmental Email</Label>
              <div className="relative">
                <Key
                  weight="duotone"
                  className="pointer-events-none absolute left-3.5 top-3 h-[18px] w-[18px] text-slate-400"
                />
                <Input
                  id="reset-email"
                  type="email"
                  required
                  placeholder="student1@acadvault.edu"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setForgotOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Send Reset Link</Button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}
