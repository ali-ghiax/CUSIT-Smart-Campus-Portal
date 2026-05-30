import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { authService } from '../services/authService';
import { getErrorMessage } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('cusit_token'));
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('cusit_user');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await authService.me();
        setUser(data.user);
        localStorage.setItem('cusit_user', JSON.stringify(data.user));
      } catch (error) {
        localStorage.removeItem('cusit_token');
        localStorage.removeItem('cusit_user');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [token]);

  const persistSession = (data) => {
    localStorage.setItem('cusit_token', data.token);
    localStorage.setItem('cusit_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  };

  const login = async (payload) => {
    try {
      const { data } = await authService.login(payload);
      persistSession(data);
      toast.success(`Welcome back, ${data.user.name}`);
      return data.user;
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  };

  const register = async (payload) => {
    try {
      const { data } = await authService.register(payload);
      persistSession(data);
      toast.success('Account created successfully');
      return data.user;
    } catch (error) {
      toast.error(getErrorMessage(error));
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('cusit_token');
    localStorage.removeItem('cusit_user');
    setToken(null);
    setUser(null);
    toast.success('Logged out');
  };

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
    }),
    [user, token, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
