import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('waypoint_token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .me(token)
      .then((data) => setUser(data.user))
      .catch(() => {
        setToken(null);
        localStorage.removeItem('waypoint_token');
      })
      .finally(() => setLoading(false));
  }, [token]);

  const login = useCallback(async (email, password) => {
    const data = await api.login({ email, password });
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('waypoint_token', data.token);
    return data.user;
  }, []);

  const signup = useCallback(async (name, email, password, isHost) => {
    const data = await api.signup({ name, email, password, isHost });
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('waypoint_token', data.token);
    return data.user;
  }, []);

  const becomeHost = useCallback(async () => {
    const data = await api.becomeHost(token);
    setUser(data.user);
    return data.user;
  }, [token]);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('waypoint_token');
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, loading, login, signup, logout, becomeHost }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
