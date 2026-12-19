import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Mail, Lock, User, Phone, Eye, EyeOff, Leaf, ArrowLeft, CheckCircle, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api, ApiError } from '../lib/api';
import { Coupon } from '../lib/types';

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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-white px-4 py-20">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/">
            <img
              src="/WhatsApp_Image_2026-06-14_at_2.54.44_PM.jpeg"
              alt="Rich Farm Auyurveda"
              className="h-24 w-auto object-contain mx-auto mb-4"
            />
          </Link>
          <h1 className="font-display text-2xl font-bold text-gray-800">
            {mode === 'login' && 'Welcome Back'}
            {mode === 'register' && 'Create Account'}
            {mode === 'otp' && 'Verify email'}
            {mode === 'forgot' && 'Reset Password'}
            {mode === 'reset' && 'Set New Password'}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {mode === 'login' && 'Sign in to your account'}
            {mode === 'register' && 'Join the wellness community'}
            {mode === 'otp' && `We sent a 6-digit code to ${form.email}`}
            {mode === 'forgot' && "We'll send a reset link to your email"}
            {mode === 'reset' && 'Choose a strong new password'}
          </p>
        </div>

        {redirect?.message && (mode === 'login' || mode === 'register') && (
          <div className="bg-amber-50 border border-amber-200 text-amber-700 text-sm px-4 py-3 rounded-xl mb-4 text-center">
            {redirect.message}
          </div>
        )}

        {/* Login / Register tabs (only for those two modes) */}
        {(mode === 'login' || mode === 'register') && (
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
            {(['login', 'register'] as const).map(m => (
              <button
                key={m}
                onClick={() => switchLoginRegister(m)}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  mode === m ? 'bg-white shadow text-green-700' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {m === 'login' ? 'Login' : 'Register'}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">

          {/* ── Register fields ── */}
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={form.name} onChange={e => update('name', e.target.value)}
                    placeholder="Your full name"
                    className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input value={form.phone}
                    onChange={e => update('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-digit mobile number"
                    className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400" />
                </div>
                <p className="text-xs text-gray-400 mt-1">Required for order updates</p>
              </div>
            </>
          )}

          {mode === 'otp' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">OTP *</label>
              <div className="relative">
                <KeyRound size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  inputMode="numeric"
                  value={form.otp}
                  onChange={e => update('otp', e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="6-digit code"
                  className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl tracking-[0.4em] text-center font-semibold focus:outline-none focus:ring-2 focus:ring-green-400"
                />
              </div>
              <button
                type="button"
                onClick={async () => {
                  setError('');
                  const { error } = await resendSignupOtp(form.email);
                  if (error) { setError(error); return; }
                  setSuccess('A new code was sent.');
                }}
                className="text-xs text-green-700 hover:underline font-medium mt-2"
              >
                Resend OTP
              </button>
            </div>
          )}

          {/* ── Email (login / register / forgot) ── */}
          {mode !== 'reset' && mode !== 'otp' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="email" value={form.email} onChange={e => update('email', e.target.value)}
                  placeholder="your@email.com"
                  className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400" />
              </div>
            </div>
          )}

          {/* ── Password (login / register) ── */}
          {(mode === 'login' || mode === 'register') && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-gray-700">Password *</label>
                {mode === 'login' && (
                  <button type="button" onClick={() => { setMode('forgot'); setError(''); setSuccess(''); }}
                    className="text-xs text-green-700 hover:underline font-medium">
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type={showPass ? 'text' : 'password'} value={form.password}
                  onChange={e => update('password', e.target.value)}
                  placeholder={mode === 'register' ? 'Min. 6 characters' : 'Enter password'}
                  className="w-full pl-9 pr-10 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400" />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          )}

          {/* ── New password fields (reset mode) ── */}
          {mode === 'reset' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Password *</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type={showNewPass ? 'text' : 'password'} value={form.newPassword}
                    onChange={e => update('newPassword', e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full pl-9 pr-10 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400" />
                  <button type="button" onClick={() => setShowNewPass(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password *</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="password" value={form.confirmPassword}
                    onChange={e => update('confirmPassword', e.target.value)}
                    placeholder="Repeat your new password"
                    className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400" />
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xl">
              <CheckCircle size={16} className="flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 disabled:bg-green-300 text-white font-bold py-3.5 rounded-xl transition-colors mt-2">
            {loading
              ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              : mode === 'login' ? <><Leaf size={16} /> Sign In</>
              : mode === 'register' ? <><Leaf size={16} /> Send OTP</>
              : mode === 'otp' ? <><Leaf size={16} /> Verify & Create Account</>
              : mode === 'forgot' ? 'Send Reset Link'
              : 'Update Password'
            }
          </button>
        </form>

        {/* Back / toggle links */}
        <div className="text-center mt-4 space-y-2">
          {(mode === 'forgot' || mode === 'reset' || mode === 'otp') ? (
            <button onClick={() => { setMode(mode === 'otp' ? 'register' : 'login'); setError(''); setSuccess(''); setForm(f => ({ ...f, otp: '' })); }}
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-green-700 mx-auto transition-colors">
              <ArrowLeft size={14} /> {mode === 'otp' ? 'Back to Register' : 'Back to Login'}
            </button>
          ) : (
            <p className="text-sm text-gray-500">
              {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <button onClick={() => switchLoginRegister(mode === 'login' ? 'register' : 'login')}
                className="text-green-700 font-semibold hover:underline">
                {mode === 'login' ? 'Register' : 'Sign In'}
              </button>
            </p>
          )}

          <p className="text-xs text-gray-400">
            <Link to="/" className="hover:text-green-600">← Back to home</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
