import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const Ctx = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // sessionStorage clears when browser closes — no persistent login
    const token = sessionStorage.getItem('cm_token');
    const saved = sessionStorage.getItem('cm_user');
    if (token && saved) {
      try {
        const parsedUser = JSON.parse(saved);
        setUser(parsedUser);
        axios.defaults.headers.common['Authorization'] = 'Bearer ' + token;
      } catch {
        sessionStorage.removeItem('cm_token');
        sessionStorage.removeItem('cm_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await axios.post('/api/auth/login', { email, password });
    sessionStorage.setItem('cm_token', data.token);
    sessionStorage.setItem('cm_user', JSON.stringify(data.user));
    axios.defaults.headers.common['Authorization'] = 'Bearer ' + data.token;
    setUser(data.user);
  };

  const register = async (username, email, password) => {
    const { data } = await axios.post('/api/auth/register', { username, email, password });
    sessionStorage.setItem('cm_token', data.token);
    sessionStorage.setItem('cm_user', JSON.stringify(data.user));
    axios.defaults.headers.common['Authorization'] = 'Bearer ' + data.token;
    setUser(data.user);
  };

  const logout = () => {
    sessionStorage.removeItem('cm_token');
    sessionStorage.removeItem('cm_user');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  return (
    <Ctx.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </Ctx.Provider>
  );
};

export const useAuth = () => useContext(Ctx);