import { useState } from 'react';
import { BellRing, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePushNotifications } from '../../hooks/usePushNotifications';

const SNOOZE_KEY = 'hotfix_push_prompt_dismissed_at';
const SNOOZE_MS = 24 * 60 * 60 * 1000;

function isSnoozed() {
  try {
    const raw = localStorage.getItem(SNOOZE_KEY);
    if (!raw) return false;
    return Date.now() - Number(raw) < SNOOZE_MS;
  } catch {
    return false;
  }
}

export function PushPermissionBanner() {
  const { user } = useAuth();
  const push = usePushNotifications();
  const [dismissed, setDismissed] = useState(() => isSnoozed());

  if (!user || !push.supported) return null;
  if (push.permission === 'granted' || push.subscribed) return null;
  if (dismissed) return null;

  const isDenied = push.permission === 'denied';

  const handleDismiss = () => {
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }
    setDismissed(true);
  };

  return (
    <div className="fixed bottom-20 inset-x-0 z-30 flex justify-center px-4 pointer-events-none">
      <div className="pointer-events-auto al-frame w-full max-w-[420px] rounded-[22px] p-2 animate-slide-up">
        <div className="al-tile rounded-[14px] px-3.5 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="al-well w-9 h-9 rounded-[10px] flex items-center justify-center text-emerald-400 shrink-0">
              <BellRing className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#f4f4f5] leading-tight">
                {isDenied ? 'Notifications blocked' : 'Stay sharp, not scrolling'}
              </p>
              <p className="text-[11px] text-[#f4f4f5]/60 leading-snug">
                {isDenied
                  ? 'Allow notifications in browser settings for streak nudges.'
                  : 'Allow push reminders so you never miss a quick fix.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!isDenied && (
              <button
                type="button"
                disabled={push.busy}
                onClick={() => void push.togglePush(true)}
                className="al-well px-3 py-1.5 rounded-[10px] text-xs font-semibold text-emerald-300 hover:brightness-115 transition disabled:opacity-50"
              >
                {push.busy ? '...' : 'Allow'}
              </button>
            )}
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss notification reminder"
              className="al-well w-7 h-7 rounded-[10px] flex items-center justify-center text-[#f4f4f5]/50 hover:text-[#f4f4f5] transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
