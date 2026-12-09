import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '@/services/api/endpoints';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [authModalOptions, setAuthModalOptions] = useState(null);

  const openAuthModal = useCallback((options = {}) => {
    setAuthModalOptions({
      mode: options.mode ?? 'login',
      onSuccess: options.onSuccess,
    });
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOptions(null);
  }, []);

  const refreshUser = useCallback(async () => {
    setIsAuthLoading(true);
    setAuthError(null);
    try {
      const response = await authApi.me();
      setUser(response.data.user);
      return response.data.user;
    } catch (error) {
      if (error.statusCode === 401) {
        setUser(null);
        setAuthError(null);
        return null;
      }
      setAuthError(error);
      return null;
    } finally {
      setIsAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const value = useMemo(
    () => ({
      user,
      isAuthLoading,
      authError,
      isAdmin: user?.role === 'admin',
      refreshUser,
      setUser,
      isAuthModalOpen: authModalOptions !== null,
      authModalMode: authModalOptions?.mode ?? 'login',
      authModalOnSuccess: authModalOptions?.onSuccess,
      openAuthModal,
      closeAuthModal,
      async login(payload) {
        const response = await authApi.login(payload);
        setUser(response.data.user);
        setAuthError(null);
        return response;
      },
      async register(payload) {
        const response = await authApi.register(payload);
        setUser(response.data.user);
        setAuthError(null);
        return response;
      },
      async logout() {
        try {
          await authApi.logout();
        } finally {
          setUser(null);
          setAuthError(null);
        }
      },
    }),
    [user, isAuthLoading, authError, refreshUser, authModalOptions, openAuthModal, closeAuthModal],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
};
