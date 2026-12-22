import { useEffect, useState } from 'react';
import { Flame, LogOut, Shield, Shuffle, Upload, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { BellToggle } from '../components/common/BellToggle';
import { HotfixCardNav } from '../components/common/HotfixCardNav';
import { Lanyard } from '../components/common/Lanyard';
import { LevelSlider } from '../components/common/LevelSlider';
import { SlideCommit } from '../components/common/SlideCommit';
import { useAuth } from '../context/AuthContext';
import { usePushNotifications } from '../hooks/usePushNotifications';
import { getRandomAnimeAvatar, uploadAvatarImage } from '../lib/avatars';

const LEVELS = [
  { key: 'learner', label: 'Learner' },
  { key: 'intern', label: 'Intern' },
  { key: 'junior', label: 'Junior Dev' },
  { key: 'sde1', label: 'SDE-1' },
  { key: 'sde2', label: 'SDE-2' },
  { key: 'senior', label: 'Senior' },
  { key: 'staff', label: 'Staff' },
];

export function HomePlaceholder() {
  const { user, logout, refreshMe } = useAuth();
  const push = usePushNotifications();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [username, setUsername] = useState(user?.username || '');
  const [selectedLevel, setSelectedLevel] = useState('learner');
  const [highestUnlockedLevel, setHighestUnlockedLevel] = useState('learner');
  const [overallProgress, setOverallProgress] = useState(null);
  const [xpInfo, setXpInfo] = useState(null);
  const [updatingAvatar, setUpdatingAvatar] = useState(false);

  const avatarUrl = user?.avatarUrl || getRandomAnimeAvatar(user?.username);

  useEffect(() => {
    setFullName(user?.fullName || '');
    setUsername(user?.username || '');
  }, [user]);

  useEffect(() => {
    apiFetch('/api/progress/overview')
      .then((res) => {
        const first = res.categories?.[0];
        if (first?.currentLevelKey) setSelectedLevel(first.currentLevelKey);
        if (res.highestUnlockedLevelKey) setHighestUnlockedLevel(res.highestUnlockedLevelKey);
        if (res.overallProgress) setOverallProgress(res.overallProgress);
        if (res.xpInfo) setXpInfo(res.xpInfo);
      })
      .catch(() => {});
  }, []);

  const highestUnlockedIdx = Math.max(
    0,
    LEVELS.findIndex((l) => l.key === highestUnlockedLevel)
  );
  const selectedLevelIdx = Math.max(
    0,
    LEVELS.findIndex((l) => l.key === selectedLevel)
  );
  const isSelectedLevelLocked = selectedLevelIdx > highestUnlockedIdx;
  const selectedLevelLabel = LEVELS[selectedLevelIdx]?.label || selectedLevel;
  const unlockedLevelLabel = LEVELS[highestUnlockedIdx]?.label || highestUnlockedLevel;

  const updateAvatar = async (nextUrl) => {
    setUpdatingAvatar(true);
    try {
      await apiFetch('/api/auth/profile', {
        method: 'PATCH',
        data: { avatarUrl: nextUrl },
      });
      await refreshMe();
    } finally {
      setUpdatingAvatar(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUpdatingAvatar(true);
    try {
      const url = await uploadAvatarImage(file);
      await updateAvatar(url);
    } finally {
      setUpdatingAvatar(false);
    }
  };

  const saveProfileChanges = async () => {
    await apiFetch('/api/auth/profile', {
      method: 'PATCH',
      data: {
        fullName: fullName.trim(),
        username: username.trim(),
        startingLevel: selectedLevel,
      },
    });
    await refreshMe();
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    await saveProfileChanges();
  };

  return (
    <div className="min-h-dvh w-full text-[#f4f4f5] px-4 pt-4 pb-28 relative overflow-x-hidden">
      <div className="max-w-[420px] mx-auto space-y-4 relative z-10">
        <div className="relative z-30">
          <HotfixCardNav maxWidth={420} />
        </div>

        {/* Interactive 3D Lanyard Badge */}
        <div className="al-frame rounded-[26px] p-[12px] space-y-2.5">
          <div className="h-[320px] w-full rounded-[16px] bg-black/25 overflow-hidden relative">
            <Lanyard
              frontImage={avatarUrl}
              backImage="/hotfix-logo.jpg"
              cardColor="#20232a"
              strapColor="#111111"
              metal="silver"
              finish="matte"
              size={0.62}
              strapLength={0.42}
            />
          </div>

          <div className="al-tile rounded-[14px] px-4 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#f4f4f5]">Push Reminders</p>
              <p className="text-[11px] text-[#f4f4f5]/55">
                {push.statusMessage || 'Streak reminders & updates'}
              </p>
            </div>
            <BellToggle
              offLabel="Notify me"
              onLabel="Notified"
              size="sm"
              radius={14}
              color="#f4f4f5"
              background="#20232a"
              onColor="#18181b"
              onBackground="#f4f4f5"
              pressed={push.subscribed}
              disabled={push.busy || !push.supported}
              onChange={(next) => void push.togglePush(next)}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="al-tile py-2.5 px-3 rounded-[12px] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-115 transition">
              <Upload className="w-3.5 h-3.5" />
              <span>{updatingAvatar ? 'Uploading...' : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={updatingAvatar}
                onChange={(e) => void handleFileUpload(e)}
              />
            </label>
            <button
              type="button"
              disabled={updatingAvatar}
              onClick={() => void updateAvatar(getRandomAnimeAvatar())}
              className="al-tile py-2.5 px-3 rounded-[12px] text-xs font-semibold flex items-center justify-center gap-1.5 hover:brightness-115 transition disabled:opacity-50"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Random Anime</span>
            </button>
          </div>
        </div>

        {/* Editable Profile Card */}
        <section className="al-frame rounded-[26px] p-[12px] space-y-2.5 text-[#f4f4f5]">
          <div className="al-tile rounded-[14px] px-4 py-3.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={avatarUrl}
                alt={user?.username}
                className="w-10 h-10 rounded-xl object-cover bg-[#18181b] ring-1 ring-white/15 shrink-0"
              />
              <div className="min-w-0">
                <h1 className="text-base font-bold leading-tight truncate">
                  {user?.fullName || `@${user?.username}`}
                </h1>
                <p className="text-xs text-[#f4f4f5]/55 truncate">@{user?.username}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  className="al-well w-9 h-9 rounded-[10px] flex items-center justify-center hover:brightness-110 transition"
                  aria-label="Admin panel"
                >
                  <Shield className="w-4 h-4 text-[#f4f4f5]" />
                </Link>
              )}
              <button
                type="button"
                onClick={() => void logout()}
                className="al-well w-9 h-9 rounded-[10px] flex items-center justify-center text-rose-400 hover:brightness-110 transition"
                aria-label="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="al-tile rounded-[14px] p-4 space-y-3">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#f4f4f5]/60">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-sm focus:outline-none focus:ring-1 focus:ring-white/30"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-[#f4f4f5]/60">Username</label>
              <input
                type="text"
                minLength={3}
                maxLength={24}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-white/30"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-[#f4f4f5]/60">Current Level</label>
              <LevelSlider
                levels={LEVELS}
                value={selectedLevel}
                onChange={setSelectedLevel}
              />
              <p
                className={`text-[11px] leading-relaxed ${
                  isSelectedLevelLocked ? 'text-amber-300' : 'text-[#f4f4f5]/55'
                }`}
              >
                {isSelectedLevelLocked
                  ? `Locked: Solve at least 45% of ${unlockedLevelLabel} questions to unlock ${selectedLevelLabel} (${overallProgress?.solvedPct ?? 0}% / 45% solved).`
                  : `Minimum 45% questions solved required to unlock the next level (${overallProgress?.solvedPct ?? 0}% / 45% solved in ${unlockedLevelLabel}).`}
              </p>
            </div>

            <div className="pt-1 flex justify-center">
              <SlideCommit
                label={isSelectedLevelLocked ? 'Level locked (45%)' : 'Slide to save'}
                doneLabel="Saved"
                errorLabel="Save failed"
                disabled={isSelectedLevelLocked}
                onConfirm={saveProfileChanges}
                trackColor="#181a20"
                handleColor="#f4f4f5"
                successColor="#22c55e"
                dangerColor="#e5484d"
                width={312}
                height={50}
                radius={14}
                holdMs={1500}
              />
            </div>
          </form>

          <div className="al-tile rounded-[14px] px-4 py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#f4f4f5]">Push Reminders</p>
              <p className="text-[11px] text-[#f4f4f5]/55">
                {push.statusMessage || 'Streak reminders & updates'}
              </p>
            </div>
            <BellToggle
              offLabel="Notify me"
              onLabel="Notified"
              size="sm"
              radius={14}
              color="#f4f4f5"
              background="#20232a"
              onColor="#18181b"
              onBackground="#f4f4f5"
              pressed={push.subscribed}
              disabled={push.busy || !push.supported}
              onChange={(next) => void push.togglePush(next)}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="al-tile rounded-[14px] p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#f4f4f5]/65">
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="w-4 h-4" />
                  <span>Total XP</span>
                </span>
                <span className="font-mono text-[11px] text-emerald-400">
                  Lv.{xpInfo?.xpLevel ?? user?.gamification?.xpLevel ?? 1}
                </span>
              </div>
              <p className="text-2xl font-bold">{user?.gamification?.totalXp ?? 0}</p>
              <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                  style={{
                    width: `${Math.max(4, xpInfo?.progressPct ?? user?.gamification?.progressPct ?? 0)}%`,
                  }}
                />
              </div>
            </div>
            <div className="al-tile rounded-[14px] p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#f4f4f5]/65">
                <Flame className="w-4 h-4" />
                <span>Streak</span>
              </div>
              <p className="text-2xl font-bold mt-1">{user?.gamification?.currentStreak ?? 0}d</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
