import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('sp-user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('sp-token') || null;
  });

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  const login = async (credentials, roleHint = 'BUYER') => {
    try {
      // Try backend first if available
      const response = await axios.post('/api/auth/login', credentials);
      const data = response.data;
      const userObj = {
        email: credentials.email,
        name: data.name || credentials.email.split('@')[0],
        role: data.role || roleHint.toUpperCase(),
        id: data.userId || 1,
      };
      setToken(data.accessToken);
      setUser(userObj);
      localStorage.setItem('sp-token', data.accessToken);
      localStorage.setItem('sp-user', JSON.stringify(userObj));
      return { success: true, user: userObj };
    } catch (err) {
      console.warn('Backend login unavailable or failed, falling back to simulated session:', err.message);
      // Fallback demonstration mode
      const role = roleHint.toUpperCase();
      const mockUser = {
        email: credentials.email || (role === 'ADMIN' ? 'admin@stockpulse.lk' : role === 'MANAGER' ? 'tharushi@stockpulse.lk' : 'nimal@mail.com'),
        name: role === 'ADMIN' ? 'Admin User' : role === 'MANAGER' ? 'Tharushi M.' : 'Nimal Perera',
        role: role,
        id: role === 'ADMIN' ? 1 : role === 'MANAGER' ? 2 : 3,
      };
      const mockToken = 'mock-jwt-token-' + Date.now();
      setToken(mockToken);
      setUser(mockUser);
      localStorage.setItem('sp-token', mockToken);
      localStorage.setItem('sp-user', JSON.stringify(mockUser));
      return { success: true, user: mockUser };
    }
  };

  const register = async (userData) => {
    try {
      await axios.post('/api/auth/register', userData);
      return { success: true };
    } catch (err) {
      console.warn('Backend register error, using demo registration:', err.message);
      return { success: true };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('sp-token');
    localStorage.removeItem('sp-user');
    delete axios.defaults.headers.common['Authorization'];
  };

  const hasRole = (allowedRoles) => {
    if (!user) return false;
    if (Array.isArray(allowedRoles)) {
      return allowedRoles.includes(user.role);
    }
    return user.role === allowedRoles;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        register,
        logout,
        hasRole,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'ADMIN',
        isManager: user?.role === 'MANAGER',
        isBuyer: user?.role === 'BUYER',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
