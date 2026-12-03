import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { setAuthToken, getAuthToken } from '../services/apiClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    setAuthToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;
    const handleUnauthorized = () => {
      if (active) setUser(null);
    };
    window.addEventListener('carecircle:unauthorized', handleUnauthorized);

    if (!getAuthToken()) {
      setLoading(false);
    } else {
      authService
        .getCurrentUser()
        .then(({ user: currentUser }) => {
          if (active) setUser(currentUser);
        })
        .catch(() => {
          if (active) clearSession();
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    return () => {
      active = false;
      window.removeEventListener('carecircle:unauthorized', handleUnauthorized);
    };
  }, [clearSession]);

  const establishSession = useCallback((response) => {
    setAuthToken(response.accessToken);
    setUser(response.user);
    return response.user;
  }, []);

  const login = useCallback(
    async (credentials) => establishSession(await authService.login(credentials)),
    [establishSession],
  );
  const registerStudent = useCallback(
    async (payload) =>
      establishSession(await authService.registerStudent(payload)),
    [establishSession],
  );
  const registerCaretaker = useCallback(
    async (payload) =>
      establishSession(await authService.registerCaretaker(payload)),
    [establishSession],
  );
  const logout = useCallback(async () => {
    try {
      if (getAuthToken()) await authService.logout();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      registerStudent,
      registerCaretaker,
      logout,
      clearSession,
    }),
    [user, loading, login, registerStudent, registerCaretaker, logout, clearSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.');
  }
  return context;
}
