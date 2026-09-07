import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => authService.getCurrentUser());
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(authService.getCurrentUser()));
  const [isLoading, setIsLoading] = useState(false);

  const login = async (email, password, role = 'student') => {
    setIsLoading(true);
    try {
      const user = await authService.login(email, password, role);
      setCurrentUser(user);
      setIsAuthenticated(true);
      return user;
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (userData) => {
    setIsLoading(true);
    try {
      await new Promise(r => setTimeout(r, 500));
      const user = {
        id: `STU${Math.floor(1000 + Math.random() * 9000)}`,
        rollNo: userData.rollNo || 'CS2026999',
        name: userData.name,
        email: userData.email,
        role: userData.role || 'student',
        course: userData.course || 'Computer Science & Engineering',
        semester: userData.semester || 1,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80'
      };
      sessionStorage.setItem('edupay_auth_session', JSON.stringify(user));
      setCurrentUser(user);
      setIsAuthenticated(true);
      return user;
    } finally {
      setIsLoading(false);
    }
  };

  const switchRole = (role) => {
    const user = authService.switchRole(role);
    setCurrentUser(user);
    setIsAuthenticated(true);
    return user;
  };

  const logout = async () => {
    await authService.logout();
    setCurrentUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated,
        role: currentUser?.role || 'student',
        isAdmin: currentUser?.role === 'admin',
        isStudent: currentUser?.role === 'student',
        login,
        signup,
        switchRole,
        logout,
        isLoading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
