import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, Leaf, Eye, EyeOff, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api, ApiError } from '../../lib/api';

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

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-900 px-4">
      <div className="w-full max-w-sm">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gold-600 rounded-2xl mb-4 shadow-lg">
            <Leaf size={40} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">
            {mode === 'login' && 'Admin Panel'}
            {mode === 'forgot' && 'Reset Password'}
            {mode === 'reset' && 'Set New Password'}
          </h1>
          <p className="text-green-300 text-sm mt-1">
            {mode === 'login' && 'Rich Farm Auyurveda'}
            {mode === 'forgot' && "We'll send a reset link to your email"}
            {mode === 'reset' && 'Choose a strong new password'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 shadow-xl space-y-4">

          {/* Email (login + forgot) */}
          {mode !== 'reset' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type="email" value={form.email}
                  onChange={e => setField('email', e.target.value)}
                  placeholder="admin@richfarm.com"
                  className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
            </div>
          )}

          {/* Password (login) */}
          {mode === 'login' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <button type="button" onClick={() => { setMode('forgot'); setError(''); setSuccess(''); }}
                  className="text-xs text-green-700 hover:underline font-medium">
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input type={showPass ? 'text' : 'password'} value={form.password}
                  onChange={e => setField('password', e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500" />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          )}

          {/* New password fields (reset) */}
          {mode === 'reset' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type={showNewPass ? 'text' : 'password'} value={form.newPassword}
                    onChange={e => setField('newPassword', e.target.value)}
                    placeholder="Min. 6 characters"
                    className="w-full pl-9 pr-10 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500" />
                  <button type="button" onClick={() => setShowNewPass(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showNewPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="password" value={form.confirmPassword}
                    onChange={e => setField('confirmPassword', e.target.value)}
                    placeholder="Repeat your new password"
                    className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500" />
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 px-3 py-2.5 rounded-xl border border-red-100">
              <AlertCircle size={16} className="flex-shrink-0" /> {error}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 text-green-700 text-sm bg-green-50 px-3 py-2.5 rounded-xl border border-green-100">
              <CheckCircle size={16} className="flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full bg-green-700 hover:bg-green-800 disabled:bg-green-300 text-white font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2">
            {loading
              ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              : mode === 'login' ? 'Sign In'
              : mode === 'forgot' ? 'Send Reset Link'
              : 'Update Password'
            }
          </button>

          {(mode === 'forgot' || mode === 'reset') && (
            <button type="button" onClick={() => { setMode('login'); setError(''); setSuccess(''); }}
              className="w-full flex items-center justify-center gap-1.5 text-sm text-gray-500 hover:text-green-700 transition-colors py-1">
              <ArrowLeft size={14} /> Back to Login
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
