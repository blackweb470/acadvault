import React, { createContext, useCallback, useContext, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authenticateUser, getProfileById, resetDb } from '@/data/mockDb';
import type { Profile } from '@/types/database';
import { useIdleTimeout } from './useIdleTimeout';

const SESSION_USER_KEY = 'acadvault_current_user_id';

interface AuthContextValue {
  user: Profile | null;
  login: (email: string, password: string) => Promise<Profile>;
  logout: (reason?: string) => void;
  resetDemoData: () => void;
  logoutMessage: string | null;
  clearLogoutMessage: () => void;
  showIdleWarning: boolean;
  idleSecondsLeft: number;
  staySignedIn: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<Profile | null>(() => {
    try {
      const savedId = window.sessionStorage.getItem(SESSION_USER_KEY);
      if (savedId) return getProfileById(savedId);
    } catch {
      // ignore
    }
    return null;
  });
  const [logoutMessage, setLogoutMessage] = useState<string | null>(null);

  const logout = useCallback(
    (reason?: string) => {
      setUser(null);
      try {
        window.sessionStorage.removeItem(SESSION_USER_KEY);
      } catch {
        // ignore
      }
      queryClient.clear();
      if (reason) setLogoutMessage(reason);
    },
    [queryClient]
  );

  const login = useCallback(
    async (email: string, password: string): Promise<Profile> => {
      const profile = authenticateUser(email, password);
      setUser(profile);
      setLogoutMessage(null);
      try {
        window.sessionStorage.setItem(SESSION_USER_KEY, profile.id);
      } catch {
        // ignore
      }
      queryClient.clear();
      return profile;
    },
    [queryClient]
  );

  const resetDemoData = useCallback(() => {
    resetDb();
    queryClient.invalidateQueries();
    if (user) {
      const refreshed = getProfileById(user.id);
      setUser(refreshed);
    }
  }, [queryClient, user]);

  const { showWarning, secondsLeft, resetTimer } = useIdleTimeout({
    enabled: Boolean(user),
    onTimeout: () => {
      logout('Your session timed out after 15 minutes of inactivity. Please sign in again.');
    },
  });

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        resetDemoData,
        logoutMessage,
        clearLogoutMessage: () => setLogoutMessage(null),
        showIdleWarning: showWarning,
        idleSecondsLeft: secondsLeft,
        staySignedIn: resetTimer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
