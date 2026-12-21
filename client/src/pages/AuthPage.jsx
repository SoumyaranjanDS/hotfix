import { useSearchParams } from 'react-router-dom';

const API_BASE = import.meta.env.VITE_API_URL || '';

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const error = searchParams.get('error')
    ? 'Sign-in could not be completed. Please try again.'
    : null;

  return (
    <div className="min-h-dvh w-full text-[#f4f4f5] flex flex-col items-center justify-between px-5 sm:px-6 safe-top safe-bottom relative overflow-hidden">

      <header className="w-full max-w-[420px] flex items-center justify-center pt-4 z-10">
        <div className="al-frame rounded-2xl px-4 py-2 flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#0B1120] border border-white/15 p-1 flex items-center justify-center">
            <img src="/logo.svg" alt="hotfix" className="w-full h-full object-contain" />
          </div>
          <span className="font-bold text-base tracking-tight">hotfix</span>
        </div>
      </header>

      <main className="w-full max-w-[420px] my-auto z-10">
        <div className="al-frame rounded-[26px] p-[12px] space-y-2.5">
          <div className="al-tile rounded-[14px] p-5 space-y-2.5">
            <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight leading-tight">
              Debug faster. Scroll smarter.
            </h1>
            <p className="text-xs sm:text-sm leading-relaxed text-[#f4f4f5]/65">
              Practice real engineering tickets in 5 minutes a day — from Learner to Staff.
            </p>
          </div>

          <div className="al-tile rounded-[14px] p-4 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#f4f4f5]/45">
              <span>JavaScript · Learner</span>
              <span>20s</span>
            </div>
            <pre className="text-xs font-mono leading-relaxed text-[#f4f4f5]/90 overflow-x-auto no-scrollbar">
              <code>{`const qty = "3";\nconsole.log(qty + 2); // "32"`}</code>
            </pre>
          </div>

          {error && (
            <div className="al-tile rounded-[14px] px-4 py-3 text-xs font-medium text-rose-400 border border-rose-500/30">
              {error}
            </div>
          )}

          <a
            href={`${API_BASE}/api/auth/oauth/google`}
            className="al-tile w-full py-3.5 px-5 rounded-[14px] font-semibold text-sm text-[#f4f4f5] flex items-center justify-center gap-3 hover:brightness-115 active:scale-[0.985] transition ring-1 ring-white/15"
          >
            <GoogleIcon />
            <span>Continue with Google</span>
          </a>
        </div>
      </main>

      <footer className="w-full max-w-[420px] pb-3 text-center text-xs text-[#f4f4f5]/45 z-10">
        hotfix • level-wise developer practice
      </footer>
    </div>
  );
}
