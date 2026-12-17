'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { apiFetch, clearToken, getToken, setToken } from './api';
import type { User } from './types';

type AuthResult = { token: string; user: User };

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  loginWithGoogle: (idToken: string) => Promise<User>;
  register: (input: {
    name: string;
    email: string;
    password: string;
    phone: string;
  }) => Promise<User>;
  logout: () => void;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      return;
    }

    try {
      const result = await apiFetch<{ user: User }>('/auth/me');
      setUser(result.user);
    } catch {
      clearToken();
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      await refresh();
      if (active) setLoading(false);
    };

    load();
    return () => {
      active = false;
    };
  }, [refresh]);

  const storeSession = useCallback((result: AuthResult) => {
    setToken(result.token);
    setUser(result.user);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await apiFetch<AuthResult>('/auth/login', {
        method: 'POST',
        skipAuth: true,
        body: { email, password },
      });
      storeSession(result);
      return result.user;
    },
    [storeSession]
  );

  const loginWithGoogle = useCallback(
    async (idToken: string) => {
      const result = await apiFetch<AuthResult>('/auth/google', {
        method: 'POST',
        skipAuth: true,
        body: { idToken },
      });
      storeSession(result);
      return result.user;
    },
    [storeSession]
  );

  const register = useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
      phone: string;
    }) => {
      const result = await apiFetch<AuthResult>('/auth/register', {
        method: 'POST',
        skipAuth: true,
        body: input,
      });
      storeSession(result);
      return result.user;
    },
    [storeSession]
  );

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, loginWithGoogle, register, logout, refresh }),
    [user, loading, login, loginWithGoogle, register, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
