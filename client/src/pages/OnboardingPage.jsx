import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Shuffle, Upload } from 'lucide-react';
import { apiFetch } from '../api/client';
import { LevelEmblem } from '../components/common/LevelEmblem';
import { useAuth } from '../context/AuthContext';
import { decodeBloomFilter } from '../lib/bloomFilter';
import {
  getRandomAnimeAvatar,
  PRESET_ANIME_AVATARS,
  uploadAvatarImage,
} from '../lib/avatars';

export function OnboardingPage() {
  const { user, refreshMe } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState(() => user?.fullName || '');
  const [username, setUsername] = useState(() => user?.username || '');
  const [avatarUrl, setAvatarUrl] = useState(
    () => user?.avatarUrl || PRESET_ANIME_AVATARS[0].url
  );
  const startingLevel = 'learner';
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [usernameStatus, setUsernameStatus] = useState('idle'); // idle | invalid | checking | available | taken
  const bloomRef = useRef(null);

  useEffect(() => {
    apiFetch('/api/auth/username-bloom')
      .then((res) => {
        bloomRef.current = decodeBloomFilter(res);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const trimmed = username.trim();
    if (!trimmed) {
      setUsernameStatus('idle');
      return;
    }
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(trimmed)) {
      setUsernameStatus('invalid');
      return;
    }
    if (user?.username && trimmed.toLowerCase() === user.username.toLowerCase()) {
      setUsernameStatus('available');
      return;
    }

    // Instant O(1) Bloom filter check on client before hitting server
    if (bloomRef.current && !bloomRef.current.mightContain(trimmed)) {
      setUsernameStatus('available');
      return;
    }

    setUsernameStatus('checking');
    const timer = setTimeout(() => {
      apiFetch('/api/auth/username-available', { params: { username: trimmed } })
        .then((res) => {
          setUsernameStatus(res.available ? 'available' : 'taken');
        })
        .catch(() => {
          setUsernameStatus('idle');
        });
    }, 150);

    return () => clearTimeout(timer);
  }, [username, user?.username]);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadAvatarImage(file);
      setAvatarUrl(url);
    } finally {
      setUploading(false);
    }
  };

  const finishOnboarding = async (overrideAvatar, redirectTo = '/') => {
    setError(null);
    setSaving(true);
    try {
      await apiFetch('/api/auth/profile', {
        method: 'PATCH',
        data: {
          fullName: fullName.trim(),
          username: username.trim(),
          avatarUrl: overrideAvatar || avatarUrl,
          startingLevel,
          onboardingCompleted: true,
        },
      });
      await refreshMe();
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Could not save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-dvh w-full flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-[420px] al-frame rounded-[26px] p-[12px] space-y-2.5 text-[#f4f4f5]">
        {/* Stepper Header */}
        <div className="al-tile rounded-[14px] px-4 py-3 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span>Setup your profile</span>
            <span className="font-mono text-[#f4f4f5]/55">Step {step} / 3</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  s <= step ? 'bg-[#f4f4f5]' : 'bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>

        {error && (
          <div className="al-tile rounded-[14px] px-4 py-2.5 text-xs text-rose-400 border border-rose-500/30">
            {error}
          </div>
        )}

        {/* Step 1: Full Name & Username */}
        {step === 1 && (
          <div className="al-tile rounded-[14px] p-4 space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#f4f4f5]/70">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/10 text-sm focus:outline-none focus:ring-1 focus:ring-white/30"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#f4f4f5]/70">Username</label>
                {usernameStatus === 'available' && (
                  <span className="text-[11px] font-mono text-emerald-400">Available</span>
                )}
                {usernameStatus === 'taken' && (
                  <span className="text-[11px] font-mono text-rose-400">Already taken</span>
                )}
                {usernameStatus === 'checking' && (
                  <span className="text-[11px] font-mono text-[#f4f4f5]/50">Checking...</span>
                )}
                {usernameStatus === 'invalid' && (
                  <span className="text-[11px] font-mono text-amber-300">
                    3–24 chars (a-z, 0-9, _)
                  </span>
                )}
              </div>
              <input
                type="text"
                minLength={3}
                maxLength={24}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="dev_handle"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/30 border border-white/10 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-white/30"
              />
            </div>
          </div>
        )}

        {/* Step 2: Avatar Upload or Random Anime */}
        {step === 2 && (
          <div className="al-tile rounded-[14px] p-4 flex flex-col items-center gap-3.5">
            <div className="w-24 h-24 rounded-2xl overflow-hidden bg-[#18181b] ring-1 ring-white/15">
              <img
                src={avatarUrl}
                alt="Avatar preview"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="grid grid-cols-6 gap-2 w-full">
              {PRESET_ANIME_AVATARS.map((av) => (
                <button
                  key={av.seed}
                  type="button"
                  onClick={() => setAvatarUrl(av.url)}
                  className={`aspect-square rounded-xl overflow-hidden ring-1 transition ${
                    avatarUrl === av.url
                      ? 'ring-white scale-105'
                      : 'ring-white/15 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={av.url} alt={av.seed} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 w-full">
              <label className="al-well py-2.5 px-3 rounded-[12px] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-115 transition">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => void handleFileChange(e)}
                />
              </label>

              <button
                type="button"
                onClick={() => setAvatarUrl(getRandomAnimeAvatar())}
                className="al-well py-2.5 px-3 rounded-[12px] text-xs font-semibold flex items-center justify-center gap-1.5 hover:brightness-115 transition"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Skip / Random</span>
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Starting Level (Learner) & 45% Cutoff */}
        {step === 3 && (
          <div className="al-tile rounded-[14px] p-4 space-y-3">
            <div className="flex items-center gap-3">
              <LevelEmblem levelKey="learner" size="md" />
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#f4f4f5]/55">
                  Starting Level
                </p>
                <h2 className="text-base font-bold text-[#f4f4f5]">Learner</h2>
              </div>
            </div>
            <p className="text-xs text-[#f4f4f5]/75 leading-relaxed">
              Everyone starts at <span className="font-semibold text-[#f4f4f5]">Learner</span>.
              Earn XP as you practice and solve at least{' '}
              <span className="font-semibold text-emerald-400">45% of questions</span> in your
              current level to unlock the next level.
            </p>
          </div>
        )}

        {/* Stepper Footer Controls */}
        <div className="flex items-center gap-2">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="al-tile px-4 py-3 rounded-[14px] text-xs font-semibold flex items-center gap-1.5 hover:brightness-115 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          )}

          {step < 3 ? (
            <button
              type="button"
              disabled={
                uploading ||
                (step === 1 &&
                  (username.trim().length < 3 ||
                    usernameStatus === 'invalid' ||
                    usernameStatus === 'taken' ||
                    usernameStatus === 'checking'))
              }
              onClick={() => setStep((s) => s + 1)}
              className="al-tile flex-1 py-3 px-4 rounded-[14px] text-sm font-semibold flex items-center justify-center gap-1.5 hover:brightness-115 transition disabled:opacity-50"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={() => void finishOnboarding(null, '/')}
              className="al-tile flex-1 py-3 px-4 rounded-[14px] text-sm font-semibold flex items-center justify-center gap-1.5 hover:brightness-115 transition disabled:opacity-50"
            >
              <span>{saving ? 'Saving...' : 'Start Practicing'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
