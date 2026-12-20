import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Mail, Lock, User, Phone, Eye, EyeOff, ArrowLeft, CheckCircle, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api, ApiError } from '../lib/api';
import { Coupon } from '../lib/types';
import { IMAGES } from '../lib/site';
import SmartImage from '../components/SmartImage';
import { LogoImage } from '../components/brand/Logo';
import { BotanicalPanel } from '../components/brand/Botanical';

type Mode = 'login' | 'register' | 'forgot' | 'reset' | 'otp';

export default function LoginPage() {
  const { signIn, signUp, verifySignupOtp, resendSignupOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const resetToken = searchParams.get('resetToken') || '';
  const redirect = location.state as { from?: string; coupon?: Coupon; message?: string } | null;
  const [mode, setMode] = useState<Mode>(resetToken ? 'reset' : 'login');
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '', newPassword: '', confirmPassword: '', otp: '' });
  const [showPass, setShowPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (resetToken) setMode('reset');
  }, [resetToken]);

  function update(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }));
    setError('');
    setSuccess('');
  }

  function switchLoginRegister(m: 'login' | 'register') {
    setMode(m);
    setError('');
    setSuccess('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (mode === 'register') {
      if (!form.name || !form.phone || !form.email || !form.password) { setError('All fields are required'); return; }
      if (!/^\d{10}$/.test(form.phone)) { setError('Enter a valid 10-digit phone number'); return; }
      if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
      setLoading(true);
      const { error } = await signUp(form.email, form.password, form.name, form.phone);
      if (error) { setError(error); setLoading(false); return; }
      setMode('otp');
      setSuccess('Enter the 6-digit code sent to your email.');
      setLoading(false);
      return;
    }

    if (mode === 'otp') {
      if (!/^\d{6}$/.test(form.otp.trim())) { setError('Enter the 6-digit OTP'); return; }
      setLoading(true);
      const { error } = await verifySignupOtp(form.email, form.otp.trim());
      if (error) { setError(error); setLoading(false); return; }
      setLoading(false);
      navigate(redirect?.from || '/', { state: redirect?.from ? { coupon: redirect.coupon } : undefined });
      return;
    }

    if (mode === 'login') {
      if (!form.email || !form.password) { setError('Email and password are required'); return; }
      setLoading(true);
      const { error } = await signIn(form.email, form.password);
      if (error) { setError(error); setLoading(false); return; }
      setLoading(false);
      navigate(redirect?.from || '/', { state: redirect?.from ? { coupon: redirect.coupon } : undefined });
      return;
    }

    if (mode === 'forgot') {
      if (!form.email) { setError('Please enter your email address'); return; }
      setLoading(true);
      try {
        await api('/auth/forgot-password', {
          method: 'POST',
          body: JSON.stringify({ email: form.email, target: 'customer' }),
        });
        setSuccess('Password reset link sent! Check your email inbox.');
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Could not send the reset link');
      }
      setLoading(false);
      return;
    }

    if (mode === 'reset') {
      if (!form.newPassword || !form.confirmPassword) { setError('Please fill in both fields'); return; }
      if (form.newPassword.length < 6) { setError('Password must be at least 6 characters'); return; }
      if (form.newPassword !== form.confirmPassword) { setError('Passwords do not match'); return; }
      if (!resetToken) { setError('Open the reset link from your email first'); return; }
      setLoading(true);
      try {
        await api('/auth/reset-password', {
          method: 'POST',
          body: JSON.stringify({ token: resetToken, newPassword: form.newPassword }),
        });
      } catch (err) {
        setLoading(false);
        setError(err instanceof ApiError ? err.message : 'Could not update the password');
        return;
      }
      setLoading(false);
      setSuccess('Password updated successfully! Redirecting...');
      setTimeout(() => { setMode('login'); setForm(f => ({ ...f, newPassword: '', confirmPassword: '' })); }, 2000);
      return;
    }
  }

  const inputCls = 'w-full rounded-xl border border-ink/10 bg-white/70 py-2.5 pl-10 pr-4 text-[15px] text-ink placeholder:text-ink-muted/60 transition focus:border-green-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-green-600/10';
  const iconCls = 'pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted/70';
  const labelCls = 'mb-1.5 block text-[13px] font-medium text-ink/80';

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-ivory">
      {/* Image side (desktop) */}
      <aside className="relative hidden w-1/2 overflow-hidden lg:block">
        <SmartImage
          src={IMAGES.login}
          alt="Ayurvedic herbs"
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover"
          fallback={<BotanicalPanel tone="#263E24" />}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-green-950/90 via-green-950/25 to-green-950/10" />
        <Link
          to="/"
          className="absolute left-8 top-8 inline-flex items-center gap-2 rounded-full bg-ivory-50/90 px-4 py-2 text-sm font-medium text-green-950 shadow-soft backdrop-blur transition hover:bg-ivory-50"
        >
          <ArrowLeft size={15} /> Back to store
        </Link>
        <div className="absolute inset-x-0 bottom-0 p-12 text-ivory-50 xl:p-14">
          <p className="eyebrow !text-gold-300">Rich Farm Ayurveda</p>
          <p className="mt-4 max-w-md font-display text-4xl font-light leading-tight xl:text-[2.75rem]">
            Your daily ritual, <em className="text-gold-300">remembered</em>.
          </p>
          <p className="mt-4 max-w-sm text-sm text-ivory-200/80">
            Sign in to track orders, save your address and check out in seconds.
          </p>
        </div>
      </aside>

      {/* Form side */}
      <main className="flex w-full flex-col overflow-y-auto lg:w-1/2">
        <div className="flex items-center justify-between px-5 pt-5 lg:hidden">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-green-800">
            <ArrowLeft size={15} /> Store
          </Link>
        </div>

        <div className="m-auto w-full max-w-[400px] px-5 py-6">
          {/* Heading */}
          <div className="mb-6 text-center">
            <Link to="/" className="inline-block" aria-label="Rich Farm Ayurveda home">
              <LogoImage className="mx-auto h-16 w-16 sm:h-20 sm:w-20" />
            </Link>
            <h1 className="mt-3 font-display text-[2rem] font-light leading-tight text-green-950">
              {mode === 'login' && 'Welcome back'}
              {mode === 'register' && 'Create account'}
              {mode === 'otp' && 'Verify email'}
              {mode === 'forgot' && 'Reset password'}
              {mode === 'reset' && 'Set new password'}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              {mode === 'login' && 'Sign in to your account'}
              {mode === 'register' && 'Join the wellness community'}
              {mode === 'otp' && <>We sent a 6-digit code to <span className="font-medium text-ink">{form.email}</span></>}
              {mode === 'forgot' && "We'll send a reset link to your email"}
              {mode === 'reset' && 'Choose a strong new password'}
            </p>
          </div>

          {redirect?.message && (mode === 'login' || mode === 'register') && (
            <div className="mb-4 rounded-xl border border-gold-200 bg-gold-50 px-4 py-2.5 text-center text-sm text-gold-800">
              {redirect.message}
            </div>
          )}

          {/* Login / Register tabs */}
          {(mode === 'login' || mode === 'register') && (
            <div className="relative mb-5 grid grid-cols-2 rounded-full bg-ivory-200/80 p-1">
              <span
                className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-white shadow-sm transition-transform duration-300 ${mode === 'register' ? 'translate-x-full' : ''}`}
                aria-hidden
              />
              {(['login', 'register'] as const).map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => switchLoginRegister(m)}
                  className={`relative z-10 rounded-full py-2 text-sm font-semibold transition-colors ${mode === m ? 'text-green-900' : 'text-ink-muted hover:text-ink'}`}
                >
                  {m === 'login' ? 'Sign in' : 'Register'}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Register fields */}
            {mode === 'register' && (
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Full name</label>
                  <div className="relative">
                    <User size={16} className={iconCls} />
                    <input value={form.name} onChange={e => update('name', e.target.value)}
                      autoComplete="name" placeholder="Your name" className={inputCls} />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Phone</label>
                  <div className="relative">
                    <Phone size={16} className={iconCls} />
                    <input value={form.phone} inputMode="numeric" autoComplete="tel"
                      onChange={e => update('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="10-digit mobile" className={inputCls} />
                  </div>
                </div>
              </div>
            )}

            {mode === 'otp' && (
              <div>
                <div className="relative">
                  <KeyRound size={16} className={iconCls} />
                  <input
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    autoFocus
                    value={form.otp}
                    onChange={e => update('otp', e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="••••••"
                    className={`${inputCls} py-3.5 text-center text-lg font-semibold tracking-[0.5em]`}
                  />
                </div>
                <p className="mt-2 text-center text-xs text-ink-muted">
                  Didn't get it?{' '}
                  <button
                    type="button"
                    onClick={async () => {
                      setError('');
                      const { error } = await resendSignupOtp(form.email);
                      if (error) { setError(error); return; }
                      setSuccess('A new code was sent.');
                    }}
                    className="font-semibold text-green-800 hover:underline"
                  >
                    Resend code
                  </button>
                </p>
              </div>
            )}

            {/* Email (login / register / forgot) */}
            {mode !== 'reset' && mode !== 'otp' && (
              <div>
                <label className={labelCls}>Email</label>
                <div className="relative">
                  <Mail size={16} className={iconCls} />
                  <input type="email" value={form.email} onChange={e => update('email', e.target.value)}
                    autoComplete="email" placeholder="you@example.com" className={inputCls} />
                </div>
              </div>
            )}

            {/* Password (login / register) */}
            {(mode === 'login' || mode === 'register') && (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-[13px] font-medium text-ink/80">Password</label>
                  {mode === 'login' && (
                    <button type="button" onClick={() => { setMode('forgot'); setError(''); setSuccess(''); }}
                      className="text-xs font-medium text-green-800 hover:underline">
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock size={16} className={iconCls} />
                  <input type={showPass ? 'text' : 'password'} value={form.password}
                    onChange={e => update('password', e.target.value)}
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    placeholder={mode === 'register' ? 'At least 6 characters' : 'Your password'}
                    className={`${inputCls} pr-11`} />
                  <button type="button" onClick={() => setShowPass(s => !s)} aria-label={showPass ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted/70 hover:text-ink">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            )}

            {/* New password (reset) */}
            {mode === 'reset' && (
              <>
                <div>
                  <label className={labelCls}>New password</label>
                  <div className="relative">
                    <Lock size={16} className={iconCls} />
                    <input type={showNewPass ? 'text' : 'password'} value={form.newPassword}
                      onChange={e => update('newPassword', e.target.value)}
                      autoComplete="new-password" placeholder="At least 6 characters" className={`${inputCls} pr-11`} />
                    <button type="button" onClick={() => setShowNewPass(s => !s)} aria-label={showNewPass ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted/70 hover:text-ink">
                      {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Confirm password</label>
                  <div className="relative">
                    <Lock size={16} className={iconCls} />
                    <input type="password" value={form.confirmPassword}
                      onChange={e => update('confirmPassword', e.target.value)}
                      autoComplete="new-password" placeholder="Repeat your new password" className={inputCls} />
                  </div>
                </div>
              </>
            )}

            {error && (
              <div className="rounded-xl border border-clay/25 bg-clay-50 px-4 py-2.5 text-sm text-clay-600">
                {error}
              </div>
            )}

            {success && (
              <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-sm text-green-800">
                <CheckCircle size={16} className="flex-shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary !mt-5 w-full justify-center disabled:opacity-60">
              {loading
                ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                : mode === 'login' ? 'Sign in'
                : mode === 'register' ? 'Send verification code'
                : mode === 'otp' ? 'Verify & create account'
                : mode === 'forgot' ? 'Send reset link'
                : 'Update password'}
            </button>
          </form>

          {/* Back links */}
          {(mode === 'forgot' || mode === 'reset' || mode === 'otp') && (
            <button
              onClick={() => { setMode(mode === 'otp' ? 'register' : 'login'); setError(''); setSuccess(''); setForm(f => ({ ...f, otp: '' })); }}
              className="mx-auto mt-5 flex items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-green-800"
            >
              <ArrowLeft size={14} /> {mode === 'otp' ? 'Back to register' : 'Back to sign in'}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
