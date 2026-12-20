import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api, ApiError } from '../../lib/api';
import { IMAGES } from '../../lib/site';
import SmartImage from '../../components/SmartImage';
import { LogoImage } from '../../components/brand/Logo';
import { BotanicalPanel } from '../../components/brand/Botanical';

type Mode = 'login' | 'forgot' | 'reset';

export default function AdminLoginPage() {
  const { signIn, signOut } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const resetToken = searchParams.get('resetToken') || '';
  const [mode, setMode] = useState<Mode>(resetToken ? 'reset' : 'login');
  const [form, setForm] = useState({ email: '', password: '', newPassword: '', confirmPassword: '' });
  const [showPass, setShowPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (resetToken) setMode('reset');
  }, [resetToken]);

  function setField(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }));
    setError('');
    setSuccess('');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (mode === 'login') {
      if (!form.email || !form.password) { setError('Both fields are required'); return; }
      setLoading(true);
      const { error: signInError, profile } = await signIn(form.email, form.password);
      if (signInError) { setError('Invalid credentials'); setLoading(false); return; }
      if (profile?.is_admin) {
        navigate('/admin/dashboard');
      } else {
        setError('You do not have admin access');
        await signOut();
      }
      setLoading(false);
      return;
    }

    if (mode === 'forgot') {
      if (!form.email) { setError('Please enter your email address'); return; }
      setLoading(true);
      try {
        await api('/auth/forgot-password', {
          method: 'POST',
          body: JSON.stringify({ email: form.email, target: 'admin' }),
        });
        setSuccess('Reset link sent! Check your email inbox.');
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
      setSuccess('Password updated! Redirecting...');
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
        <SmartImage src={IMAGES.story} alt="" loading="eager" className="absolute inset-0 h-full w-full object-cover" fallback={<BotanicalPanel tone="#18291A" />} />
        <div className="absolute inset-0 bg-gradient-to-t from-green-950/95 via-green-950/30 to-green-950/10" />
        <Link
          to="/"
          className="absolute left-8 top-8 inline-flex items-center gap-2 rounded-full bg-ivory-50/90 px-4 py-2 text-sm font-medium text-green-950 shadow-soft backdrop-blur transition hover:bg-ivory-50"
        >
          <ArrowLeft size={15} /> Back to store
        </Link>
        <div className="absolute inset-x-0 bottom-0 p-12 text-ivory-50 xl:p-14">
          <p className="eyebrow !text-gold-300">Store admin</p>
          <p className="mt-4 max-w-md font-display text-4xl font-light leading-tight xl:text-[2.75rem]">
            Tend the store the way you <em className="text-gold-300">tend the farm</em>.
          </p>
          <p className="mt-4 max-w-sm text-sm text-ivory-200/80">Orders, products, coupons and customers, all in one place.</p>
        </div>
      </aside>

      {/* Form side */}
      <main className="flex w-full flex-col overflow-y-auto lg:w-1/2">
        <div className="flex items-center px-5 pt-5 lg:hidden">
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-green-800">
            <ArrowLeft size={15} /> Store
          </Link>
        </div>

        <div className="m-auto w-full max-w-[400px] px-5 py-6">
          {/* Heading */}
          <div className="mb-7 text-center">
            <LogoImage className="mx-auto h-16 w-16 sm:h-20 sm:w-20" />
            <p className="eyebrow mt-4">Rich Farm Ayurveda · Admin</p>
            <h1 className="mt-2 font-display text-[2rem] font-light leading-tight text-green-950">
              {mode === 'login' && 'Admin sign in'}
              {mode === 'forgot' && 'Reset password'}
              {mode === 'reset' && 'Set a new password'}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">
              {mode === 'login' && 'Only store administrators can sign in here.'}
              {mode === 'forgot' && "We'll email you a reset link."}
              {mode === 'reset' && 'Choose a strong new password.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {/* Email (login + forgot) */}
            {mode !== 'reset' && (
              <div>
                <label className={labelCls}>Email</label>
                <div className="relative">
                  <Mail size={16} className={iconCls} />
                  <input type="email" value={form.email} autoComplete="username"
                    onChange={e => setField('email', e.target.value)}
                    placeholder="admin@richfarmayurveda.com" className={inputCls} />
                </div>
              </div>
            )}

            {/* Password (login) */}
            {mode === 'login' && (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-[13px] font-medium text-ink/80">Password</label>
                  <button type="button" onClick={() => { setMode('forgot'); setError(''); setSuccess(''); }}
                    className="text-xs font-medium text-green-800 hover:underline">
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock size={16} className={iconCls} />
                  <input type={showPass ? 'text' : 'password'} value={form.password} autoComplete="current-password"
                    onChange={e => setField('password', e.target.value)}
                    placeholder="Your password" className={`${inputCls} pr-11`} />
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
                    <input type={showNewPass ? 'text' : 'password'} value={form.newPassword} autoComplete="new-password"
                      onChange={e => setField('newPassword', e.target.value)}
                      placeholder="At least 6 characters" className={`${inputCls} pr-11`} />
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
                    <input type="password" value={form.confirmPassword} autoComplete="new-password"
                      onChange={e => setField('confirmPassword', e.target.value)}
                      placeholder="Repeat your new password" className={inputCls} />
                  </div>
                </div>
              </>
            )}

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-clay/25 bg-clay-50 px-4 py-2.5 text-sm text-clay-600">
                <AlertCircle size={16} className="flex-shrink-0" /> {error}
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
                : mode === 'forgot' ? 'Send reset link'
                : 'Update password'}
            </button>
          </form>

          {(mode === 'forgot' || mode === 'reset') && (
            <button type="button" onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
              className="mx-auto mt-5 flex items-center gap-1.5 text-sm text-ink-muted transition-colors hover:text-green-800">
              <ArrowLeft size={14} /> Back to sign in
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
