import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BellRing, LogOut, Send, Shield, Sparkles } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

const PRESETS = [
  {
    label: 'Utilizing time',
    title: 'hotfix · Nice pace',
    body: 'Glad you are utilizing your time — ready for 1 more quick fix?',
  },
  {
    label: 'Other apps?',
    title: 'hotfix · Quick check',
    body: 'Wait — are you scrolling in other apps? Scroll some code instead.',
  },
  {
    label: 'Doomscroll XP',
    title: 'hotfix · XP waiting',
    body: 'Trade 60 seconds of doomscrolling for +15 XP on hotfix.',
  },
];

export function AdminPage() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [title, setTitle] = useState('hotfix · Quick check');
  const [body, setBody] = useState(
    'Wait — are you scrolling in other apps? Scroll some code instead.'
  );
  const [url, setUrl] = useState('/feed');
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState('');

  useEffect(() => {
    apiFetch('/api/push/admin/stats')
      .then((res) => setStats(res))
      .catch(() => {});
  }, []);

  const sendBroadcast = async (mode = 'custom') => {
    setSending(true);
    setSendResult('');
    try {
      const res = await apiFetch('/api/push/admin/broadcast', {
        method: 'POST',
        data: { mode, title: title.trim(), body: body.trim(), url: url.trim() || '/feed' },
      });
      setSendResult(
        `Sent to ${res.sent} device(s) across ${res.usersTargeted} user(s)${
          res.failed ? ` (${res.failed} failed)` : ''
        }.`
      );
    } catch (err) {
      setSendResult(err.message || 'Broadcast failed');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-dvh w-full text-[#f4f4f5] px-4 py-6 relative overflow-x-hidden">
      <div className="max-w-[440px] mx-auto space-y-4 relative z-10">
        <div className="al-frame rounded-[26px] p-[12px] space-y-2.5">
          <div className="al-tile rounded-[14px] px-4 py-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="al-well w-9 h-9 rounded-[10px] flex items-center justify-center text-emerald-400 shrink-0">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <h1 className="text-base font-bold leading-tight">Hotfix Admin</h1>
                <p className="text-[11px] font-mono text-[#f4f4f5]/55">@{user?.username}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Link
                to="/"
                className="al-well px-3 py-1.5 rounded-[10px] text-xs font-semibold inline-flex items-center gap-1 hover:brightness-115 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>App</span>
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                aria-label="Sign out"
                className="al-well w-8 h-8 rounded-[10px] flex items-center justify-center text-rose-400 hover:brightness-115 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="al-tile rounded-[14px] p-3.5">
              <p className="text-[11px] font-mono text-[#f4f4f5]/55">Subscribed Users</p>
              <p className="text-xl font-bold mt-0.5">{stats?.subscribedUsers ?? '—'}</p>
            </div>
            <div className="al-tile rounded-[14px] p-3.5">
              <p className="text-[11px] font-mono text-[#f4f4f5]/55">VAPID Status</p>
              <p
                className={`text-sm font-bold mt-1 ${
                  stats?.vapidConfigured ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                {stats ? (stats.vapidConfigured ? 'Ready' : 'Not configured') : '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Push Notification Broadcaster */}
        <section className="al-frame rounded-[26px] p-[12px] space-y-2.5">
          <div className="al-tile rounded-[14px] px-4 py-3 flex items-center gap-2.5">
            <BellRing className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <h2 className="text-sm font-bold leading-tight">Push Notification</h2>
              <p className="text-[11px] text-[#f4f4f5]/55">
                Send an instant push to all subscribed devices.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setTitle(p.title);
                  setBody(p.body);
                }}
                className="al-tile px-3 py-1.5 rounded-[12px] text-[11px] font-semibold hover:brightness-115 transition"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="al-tile rounded-[14px] p-4 space-y-3">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#f4f4f5]/60">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-sm focus:outline-none focus:ring-1 focus:ring-white/30"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#f4f4f5]/60">Message</label>
              <textarea
                rows={3}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-sm focus:outline-none focus:ring-1 focus:ring-white/30 resize-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#f4f4f5]/60">Open Path</label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-white/30"
              />
            </div>
          </div>

          {sendResult && (
            <div className="al-tile rounded-[14px] px-4 py-2.5 text-xs font-mono text-emerald-300">
              {sendResult}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={sending || !body.trim()}
              onClick={() => void sendBroadcast('custom')}
              className="al-tile py-3 px-3 rounded-[14px] text-xs font-semibold flex items-center justify-center gap-1.5 hover:brightness-115 transition disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{sending ? 'Sending...' : 'Send Custom'}</span>
            </button>

            <button
              type="button"
              disabled={sending}
              onClick={() => void sendBroadcast('cycle')}
              className="al-tile py-3 px-3 rounded-[14px] text-xs font-semibold text-emerald-300 flex items-center justify-center gap-1.5 hover:brightness-115 transition disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{sending ? 'Sending...' : 'Send Smart Cycle'}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
