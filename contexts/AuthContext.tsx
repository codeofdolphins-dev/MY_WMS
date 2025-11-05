"use client";

import { apiGet, apiPost } from '@/lib/api';
import { toast } from '@/utils/toast';
import { useRouter } from 'next/navigation';
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  email: string;
  role: string;
  timestamp: string;
}

interface AuthContextType {
  isLoggedIn: boolean;
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const login = (userData: User) => {
    try {
      localStorage.setItem('wms_user', JSON.stringify(userData));
      setUser(userData);
      setIsLoggedIn(true);
      console.log('User logged in:', userData);
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  };

  const logout = async () => {
    try {
      console.log('Logout function called'); // Debug log

      const res = await apiGet<any>("auth/logout");

      console.log('API response:', res); // Debug log

      if (res.success) {
        localStorage.clear();
        setUser(null);
        setIsLoggedIn(false);
        toast.success(res.message);

        router.replace("/");
      } else {
        toast.error(res.message || 'Logout failed');
      }
    } catch (error: any) {
      console.error('Error during logout:', error);
      // Even if API fails, clear local auth state
      localStorage.clear();
      setUser(null);
      setIsLoggedIn(false);
      toast.error(error?.message || 'Logout failed. Please try again.');
    }
  };

  useEffect(() => {
    const checkAuthStatus = () => {
      try {
        const userData = localStorage.getItem('wms_user');
        if (userData) {
          const parsedUser = JSON.parse(userData);
          setUser(parsedUser);
          setIsLoggedIn(true);
        } else {
          setUser(null);
          setIsLoggedIn(false);
        }
      } catch (error) {
        console.error('Error checking auth status:', error);
        setUser(null);
        setIsLoggedIn(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();

    // Listen for storage changes from other tabs
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'wms_user') {
        if (e.newValue) {
          const userData = JSON.parse(e.newValue);
          setUser(userData);
          setIsLoggedIn(true);
        } else {
          setUser(null);
          setIsLoggedIn(false);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <AuthContext.Provider value={{ isLoggedIn, user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};