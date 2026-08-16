import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem('hk_token');
      const storedUser = localStorage.getItem('hk_user');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        // Validate token and fetch fresh user
        const { data } = await api.get('/auth/me');
        setUser(data.data.user);
      } catch (err) {
        // Invalid/expired token — clear stored data
        localStorage.removeItem('hk_token');
        localStorage.removeItem('hk_user');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    const { token, user: userData } = data.data;
    localStorage.setItem('hk_token', token);
    localStorage.setItem('hk_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  }, []);

  const register = useCallback(async (name, email, password, phone) => {
    const { data } = await api.post('/auth/register', { name, email, password, phone });
    const { token, user: userData } = data.data;
    localStorage.setItem('hk_token', token);
    localStorage.setItem('hk_user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('hk_token');
    localStorage.removeItem('hk_user');
    setUser(null);
  }, []);

  const isAdmin = user?.role === 'admin';
  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAdmin, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
