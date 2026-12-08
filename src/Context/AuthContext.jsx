import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../Services/authService';
import { userService } from '../Services/userService';
import { extractApiError } from '../Services/api';

const AuthContext = createContext();

function normalizeRoles(rawRoles, fallbackRole = 'BUYER') {
  if (!Array.isArray(rawRoles) || rawRoles.length === 0) {
    return [String(fallbackRole || 'BUYER').toUpperCase().replace(/^ROLE_/, '')];
  }
  const cleaned = rawRoles
    .map((r) => {
      const val = typeof r === 'string' ? r : r?.name || r?.authority || '';
      return String(val).toUpperCase().replace(/^ROLE_/, '');
    })
    .filter(Boolean);
  return cleaned.length > 0 ? [...new Set(cleaned)] : ['BUYER'];
}

function resolvePrimaryRole(roles, roleHint) {
  const hint = roleHint ? String(roleHint).toUpperCase().replace(/^ROLE_/, '') : '';
  if (hint && roles.includes(hint)) return hint;
  if (roles.includes('ADMIN')) return 'ADMIN';
  if (roles.includes('MANAGER')) return 'MANAGER';
  if (roles.includes('BUYER')) return 'BUYER';
  return roles[0] || 'BUYER';
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('sp-user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem('sp-token') || null);
  const [refreshToken, setRefreshToken] = useState(
    () => localStorage.getItem('sp-refresh-token') || null
  );

  const logout = useCallback(() => {
    setToken(null);
    setRefreshToken(null);
    setUser(null);
    localStorage.removeItem('sp-token');
    localStorage.removeItem('sp-refresh-token');
    localStorage.removeItem('sp-user');
  }, []);

  useEffect(() => {
    const handleExpired = () => logout();
    const handleRefreshed = (e) => {
      const data = e?.detail;
      if (data?.accessToken) {
        setToken(data.accessToken);
      }
      if (data?.refreshToken) {
        setRefreshToken(data.refreshToken);
      }
    };

    window.addEventListener('sp-auth-expired', handleExpired);
    window.addEventListener('sp-auth-refreshed', handleRefreshed);
    return () => {
      window.removeEventListener('sp-auth-expired', handleExpired);
      window.removeEventListener('sp-auth-refreshed', handleRefreshed);
    };
  }, [logout]);

  const login = async (credentials, roleHint = 'BUYER') => {
    try {
      const data = await authService.login({
        email: credentials.email,
        password: credentials.password,
      });

      const roles = normalizeRoles(data.roles, roleHint);
      const activeRole = resolvePrimaryRole(roles, roleHint);
      const displayName =
        data.fullName || data.name || (data.email || credentials.email).split('@')[0];

      const userObj = {
        id: data.userId,
        userId: data.userId,
        email: data.email || credentials.email,
        fullName: displayName,
        name: displayName,
        roles,
        role: activeRole,
      };

      setToken(data.accessToken);
      if (data.refreshToken) {
        setRefreshToken(data.refreshToken);
        localStorage.setItem('sp-refresh-token', data.refreshToken);
      }
      setUser(userObj);
      localStorage.setItem('sp-token', data.accessToken);
      localStorage.setItem('sp-user', JSON.stringify(userObj));

      return { success: true, user: userObj };
    } catch (err) {
      return {
        success: false,
        message: extractApiError(err, 'Invalid credentials or inactive account.'),
      };
    }
  };

  const register = async (userData) => {
    try {
      const msg = await authService.register({
        email: userData.email,
        password: userData.password,
        fullName: userData.fullName || userData.name,
        phone: userData.phone || userData.phoneNumber || '',
      });
      return {
        success: true,
        message: typeof msg === 'string' && msg.trim()
          ? msg
          : 'Account registered successfully! Pending admin approval.',
      };
    } catch (err) {
      return {
        success: false,
        message: extractApiError(err, 'Registration failed. Please check your details.'),
      };
    }
  };

  const refreshProfile = useCallback(async () => {
    if (!user?.email) return null;
    try {
      const profile = await userService.getMe(user.email);
      const roles = normalizeRoles(profile.roles, user.role);
      const updated = {
        ...user,
        id: profile.id ?? user.id,
        userId: profile.id ?? user.userId,
        email: profile.email ?? user.email,
        fullName: profile.fullName || user.fullName,
        name: profile.fullName || user.name,
        phone: profile.phone ?? user.phone,
        isActive: profile.isActive,
        createdAt: profile.createdAt,
        roles,
        role: resolvePrimaryRole(roles, user.role),
      };
      setUser(updated);
      localStorage.setItem('sp-user', JSON.stringify(updated));
      return updated;
    } catch {
      return null;
    }
  }, [user]);

  const hasRole = (allowedRoles) => {
    if (!user) return false;
    const userRoles = Array.isArray(user.roles) ? user.roles : [user.role];
    if (Array.isArray(allowedRoles)) {
      return allowedRoles.some((r) => userRoles.includes(r) || user.role === r);
    }
    return userRoles.includes(allowedRoles) || user.role === allowedRoles;
  };

  const userRoles = Array.isArray(user?.roles) ? user.roles : user?.role ? [user.role] : [];

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        refreshToken,
        login,
        register,
        logout,
        refreshProfile,
        hasRole,
        isAuthenticated: !!user && !!token,
        isAdmin: user?.role === 'ADMIN' || userRoles.includes('ADMIN'),
        isManager: user?.role === 'MANAGER' || userRoles.includes('MANAGER'),
        isBuyer: user?.role === 'BUYER' || userRoles.includes('BUYER'),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
