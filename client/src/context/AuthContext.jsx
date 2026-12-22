import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch, clearAuthToken, setAuthToken } from '../api/client';

const AuthContext = createContext(null);

function consumeHashToken() {
  if (typeof window === 'undefined') return;
  const hash = window.location.hash || '';
  if (!hash.startsWith('#token=')) return;
  const token = decodeURIComponent(hash.slice('#token='.length));
  if (token) {
    setAuthToken(token);
  }
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalError, setAuthModalError] = useState(null);

  const openAuthModal = useCallback((errorMsg = null) => {
    setAuthModalError(errorMsg);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthModalError(null);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('error')) {
      setAuthModalError('Sign-in could not be completed. Please try again.');
      setAuthModalOpen(true);
      params.delete('error');
      const qs = params.toString();
      window.history.replaceState(null, '', window.location.pathname + (qs ? `?${qs}` : ''));
    } else if (params.get('auth') === '1') {
      setAuthModalOpen(true);
      params.delete('auth');
      const qs = params.toString();
      window.history.replaceState(null, '', window.location.pathname + (qs ? `?${qs}` : ''));
    }
  }, []);

  const refreshMe = useCallback(async () => {
    consumeHashToken();
    try {
      const res = await apiFetch('/api/auth/me');
      setUser(res.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  const login = async (identifier, password) => {
    const res = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    });
    if (res.token) setAuthToken(res.token);
    setUser(res.user);
  };

  const register = async (email, username, password) => {
    const res = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, username, password }),
    });
    if (res.token) setAuthToken(res.token);
    setUser(res.user);
  };

  const logout = async () => {
    clearAuthToken();
    await apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshMe,
        authModalOpen,
        authModalError,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
