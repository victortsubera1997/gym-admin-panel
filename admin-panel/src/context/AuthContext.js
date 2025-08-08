import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const setupAuth = async () => {
      if (token) {
        localStorage.setItem('token', token);
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        try {
          const res = await api.get('/auth/profile');
          setUser(res.data.user);
        } catch (e) {
          // Якщо токен невалідний/прострочений — скидаємо локальний стан без миттєвого редіректу
          try { localStorage.removeItem('token'); } catch {}
          delete api.defaults.headers.common['Authorization'];
          setUser(null);
          setToken(null);
        }
      } else {
        localStorage.removeItem('token');
        setUser(null);
        delete api.defaults.headers.common['Authorization'];
      }
      setLoading(false);
    };

    setupAuth();
  }, [token]);

  const login = (newToken, newUser) => {
    // ІММЕДІАТНО зберігаємо токен і підставляємо в axios, щоб перші запити були авторизовані
    try {
      localStorage.setItem('token', newToken);
      api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    } catch {}
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    try { localStorage.removeItem('token'); } catch {}
    delete api.defaults.headers.common['Authorization'];
    setUser(null);
    setToken(null);
  };

  const isAuthenticated = Boolean(user);

  return (
    <AuthContext.Provider value={{ token, user, login, logout, isAuthenticated, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);