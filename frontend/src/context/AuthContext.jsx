import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getProfileRequest, loginRequest, registerRequest } from '../services/authService';
import { setAuthToken } from '../services/api';

const AuthContext = createContext(null);

const STORAGE_KEY = 'votechain_auth';

export function AuthProvider({ children }) {
  const [token, setToken] = useState('');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      setLoading(false);
      return;
    }

    try {
      const parsed = JSON.parse(saved);
      if (parsed?.token) {
        setToken(parsed.token);
        setAuthToken(parsed.token);
      }
      if (parsed?.user) {
        setUser(parsed.user);
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!token) {
      localStorage.removeItem(STORAGE_KEY);
      setAuthToken('');
      return;
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
    setAuthToken(token);
  }, [token, user]);

  useEffect(() => {
    if (!token) {
      return;
    }

    const syncProfile = async () => {
      try {
        const data = await getProfileRequest();
        setUser(data.user);
      } catch {
        setToken('');
        setUser(null);
        localStorage.removeItem(STORAGE_KEY);
        setAuthToken('');
      }
    };

    syncProfile();
  }, [token]);

  const login = async (payload) => {
    const data = await loginRequest(payload);
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const register = async (payload) => {
    const data = await registerRequest(payload);
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const refreshProfile = async () => {
    if (!token) {
      return null;
    }

    const data = await getProfileRequest();
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
    setAuthToken('');
  };

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout,
      refreshProfile,
    }),
    [token, user, loading]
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
