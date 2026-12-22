import { useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { BottomNav } from './components/common/BottomNav';
import { InstallPwaPrompt } from './components/common/InstallPwaPrompt';
import { LiquidBackdrop } from './components/common/LiquidBackdrop';
import { PushPermissionBanner } from './components/common/PushPermissionBanner';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BackdropProvider, useBackdrop } from './context/BackdropContext';
import { ThemeProvider } from './context/ThemeContext';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminPage } from './pages/AdminPage';
import { AuthPage } from './pages/AuthPage';
import { FeedPage } from './pages/FeedPage';
import { FormatsPage } from './pages/FormatsPage';
import { HomePage } from './pages/HomePage';
import { HomePlaceholder } from './pages/HomePlaceholder';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { PlacementPage } from './pages/PlacementPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { StashPage } from './pages/StashPage';
import { TracksPage } from './pages/TracksPage';

const TAB_ORDER = ['/', '/feed', '/leaderboard', '/stash', '/profile'];

function getTabIndex(path) {
  if (path === '/') return 0;
  const idx = TAB_ORDER.findIndex((t, i) => i > 0 && path.startsWith(t));
  return idx === -1 ? 0 : idx;
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#07080D] text-[#F5F0DE]/60 text-sm">
        Loading hotfix...
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user || user.role !== 'admin') return <Navigate to="/admin-login" replace />;
  return <>{children}</>;
}

function AnimatedRoutes() {
  const location = useLocation();
  const { washState, setWashState } = useBackdrop();
  const prevIndexRef = useRef(getTabIndex(location.pathname));
  const currentIndex = getTabIndex(location.pathname);

  const slideClass =
    currentIndex > prevIndexRef.current
      ? 'animate-slide-right'
      : currentIndex < prevIndexRef.current
        ? 'animate-slide-left'
        : '';

  useEffect(() => {
    prevIndexRef.current = currentIndex;
    setWashState('idle');
  }, [currentIndex, setWashState]);

  const { user } = useAuth();
  const showBottomNav =
    Boolean(user && user.role !== 'admin') &&
    TAB_ORDER.some((t) =>
      t === '/' ? location.pathname === '/' : location.pathname.startsWith(t)
    );

  return (
    <div className="min-h-dvh w-full bg-[#06090F] text-[#f4f4f5] relative overflow-x-hidden">
      <LiquidBackdrop state={washState} />
      <div key={location.pathname} className={`relative z-10 ${slideClass}`}>
        <Routes location={location}>
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/" element={<HomePage />} />
          <Route path="/tracks" element={<TracksPage />} />
          <Route path="/formats" element={<FormatsPage />} />
          <Route path="/roadmap" element={<RoadmapPage />} />
          <Route
            path="/feed"
            element={
              <ProtectedRoute>
                <FeedPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <OnboardingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/placement"
            element={
              <ProtectedRoute>
                <PlacementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/leaderboard"
            element={
              <ProtectedRoute>
                <LeaderboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/stash"
            element={
              <ProtectedRoute>
                <StashPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <HomePlaceholder />
              </ProtectedRoute>
            }
          />
          <Route path="/soumya77" element={<Navigate to="/admin-login" replace />} />
          <Route path="/admin-login" element={<AdminLoginPage />} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminPage />
              </AdminRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <InstallPwaPrompt />
      {showBottomNav && <PushPermissionBanner />}
      {showBottomNav && <BottomNav />}
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <BackdropProvider>
        <AuthProvider>
          <BrowserRouter>
            <AnimatedRoutes />
          </BrowserRouter>
        </AuthProvider>
      </BackdropProvider>
    </ThemeProvider>
  );
}

export default App;
