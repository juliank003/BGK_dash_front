import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from '../types';
import { authApi } from '../api/authApi';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isAdmin: boolean;
  isGameMaster: boolean;
  isCafeOwner: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('bgk_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('bgk_token'));
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (token && !user) {
      authApi.me().then((res) => {
        if (res.data.data) {
          setUser(res.data.data);
          localStorage.setItem('bgk_user', JSON.stringify(res.data.data));
        }
      }).catch(() => {
        setToken(null);
        localStorage.removeItem('bgk_token');
      });
    }
  }, [token, user]);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const res = await authApi.login(email, password);
      const { token: t, user: u } = res.data.data!;
      setToken(t);
      setUser(u);
      localStorage.setItem('bgk_token', t);
      localStorage.setItem('bgk_user', JSON.stringify(u));
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Logout should clear local auth state even if the API call fails.
    }
    setToken(null);
    setUser(null);
    localStorage.removeItem('bgk_token');
    localStorage.removeItem('bgk_user');
  };

  return (
    <AuthContext.Provider value={{
      user, token, isLoading, login, logout,
      isAdmin: user?.role === 'admin',
      isGameMaster: user?.role === 'game_master',
      isCafeOwner: user?.role === 'cafe_owner',
    }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
