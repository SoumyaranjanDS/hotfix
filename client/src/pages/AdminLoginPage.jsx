import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Shield } from 'lucide-react';
import { apiFetch, setAuthToken } from '../api/client';
import { useAuth } from '../context/AuthContext';

export function AdminLoginPage() {
  const { user, refreshMe } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (user?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/auth/admin-login', {
        method: 'POST',
        data: { email: email.trim(), password },
      });
      if (res.token) setAuthToken(res.token);
      await refreshMe();
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid admin credentials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh w-full flex flex-col items-center justify-center px-4 py-8 text-[#f4f4f5]">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[400px] al-frame rounded-[26px] p-[12px] space-y-2.5"
      >
        <div className="al-tile rounded-[14px] px-4 py-3.5 flex items-center gap-3">
          <div className="al-well w-10 h-10 rounded-[12px] flex items-center justify-center text-emerald-400 shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight">Admin Login</h1>
            <p className="text-xs text-[#f4f4f5]/55">Sign in with your admin email & password</p>
          </div>
        </div>

        {error && (
          <div className="al-tile rounded-[14px] px-4 py-2.5 text-xs text-rose-400 border border-rose-500/30">
            {error}
          </div>
        )}

        <div className="al-tile rounded-[14px] p-4 space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#f4f4f5]/70">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@soumya.site"
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/10 text-sm focus:outline-none focus:ring-1 focus:ring-white/30"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#f4f4f5]/70">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/10 text-sm focus:outline-none focus:ring-1 focus:ring-white/30"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="al-tile w-full py-3 px-4 rounded-[14px] text-sm font-semibold flex items-center justify-center gap-2 hover:brightness-115 transition disabled:opacity-50"
        >
          <span>{submitting ? 'Signing in...' : 'Open Admin Console'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
