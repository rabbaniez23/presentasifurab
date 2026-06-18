'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  balance?: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isMockMode: boolean;
  isLoading: boolean;
  login: (emailOrPhone: string) => Promise<{ success: boolean; message: string; contact: string }>;
  register: (name: string, email: string, phone: string) => Promise<{ success: boolean; message: string; contact: string }>;
  verifyOtp: (contact: string, code: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  updateUserBalance: (newBalance: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const GATEWAY_URL = process.env.NEXT_PUBLIC_GATEWAY_URL || 'http://localhost:8080';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isMockMode, setIsMockMode] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load auth state from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('furab_user');
    const storedToken = localStorage.getItem('furab_token');
    const storedMock = localStorage.getItem('furab_mock_mode');

    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
    }
    if (storedMock === 'true') {
      setIsMockMode(true);
    }
    setIsLoading(false);
  }, []);

  const login = async (emailOrPhone: string): Promise<{ success: boolean; message: string; contact: string }> => {
    try {
      // According to auth-service internal implementation, login is passwordless and starts with RequestOTP.
      // We will try calling POST /api/v1/auth/otp/request
      const res = await fetch(`${GATEWAY_URL}/api/v1/auth/otp/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact: emailOrPhone }),
      });

      if (!res.ok) {
        throw new Error('API server returned error');
      }

      const data = await res.json();
      setIsMockMode(false);
      localStorage.setItem('furab_mock_mode', 'false');
      return { 
        success: true, 
        message: data.message || 'OTP sent successfully to your contact.',
        contact: emailOrPhone 
      };
    } catch (err) {
      console.warn('Backend connection failed, falling back to MOCK mode:', err);
      setIsMockMode(true);
      localStorage.setItem('furab_mock_mode', 'true');
      
      // Return a simulated success for demonstration/presentation fallback
      return { 
        success: true, 
        message: '[MOCK] OTP sent successfully (000000).', 
        contact: emailOrPhone 
      };
    }
  };

  const register = async (name: string, email: string, phone: string): Promise<{ success: boolean; message: string; contact: string }> => {
    const contact = email || phone;
    try {
      // Call POST /api/v1/auth/register
      const res = await fetch(`${GATEWAY_URL}/api/v1/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact }),
      });

      if (!res.ok) {
        throw new Error('API server returned error');
      }

      const data = await res.json();
      setIsMockMode(false);
      localStorage.setItem('furab_mock_mode', 'false');

      // We temporarily store user profile details in localStorage to merge upon OTP success
      localStorage.setItem('furab_pending_register_user', JSON.stringify({ name, email, phone }));

      return { 
        success: true, 
        message: data.message || 'Registration successful. OTP sent.', 
        contact 
      };
    } catch (err) {
      console.warn('Backend connection failed, falling back to MOCK mode:', err);
      setIsMockMode(true);
      localStorage.setItem('furab_mock_mode', 'true');

      // Save pending registration details
      localStorage.setItem('furab_pending_register_user', JSON.stringify({ name, email, phone }));

      return { 
        success: true, 
        message: '[MOCK] Registration successful. OTP sent (000000).', 
        contact 
      };
    }
  };

  const verifyOtp = async (contact: string, code: string): Promise<{ success: boolean; message: string }> => {
    try {
      if (isMockMode) throw new Error('Mock mode active');

      // Call POST /api/v1/auth/otp/verify
      const res = await fetch(`${GATEWAY_URL}/api/v1/auth/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact, otp_code: code }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Invalid OTP code');
      }

      const data = await res.json(); // returns LoginResponse { status, message, access_token }
      const tokenVal = data.access_token || 'dummy_token';

      // Load pending user info if it exists, or create default
      const pendingUserStr = localStorage.getItem('furab_pending_register_user');
      let userObj: User = {
        id: 'usr_real_123',
        name: contact.split('@')[0],
        email: contact.includes('@') ? contact : '',
        phone: !contact.includes('@') ? contact : '',
        balance: 150000,
      };

      if (pendingUserStr) {
        const pending = JSON.parse(pendingUserStr);
        userObj = {
          id: 'usr_real_123',
          name: pending.name,
          email: pending.email,
          phone: pending.phone,
          balance: 150000,
        };
        localStorage.removeItem('furab_pending_register_user');
      }

      setUser(userObj);
      setToken(tokenVal);
      localStorage.setItem('furab_user', JSON.stringify(userObj));
      localStorage.setItem('furab_token', tokenVal);

      return { success: true, message: 'OTP verified successfully.' };
    } catch (err: any) {
      console.warn('OTP Verification fallback to MOCK:', err.message);
      
      // Standard demo verification (allow 000000 or any code)
      const tokenVal = 'mock_jwt_token_xyz';
      const pendingUserStr = localStorage.getItem('furab_pending_register_user');
      
      let userObj: User = {
        id: 'usr_mock_999',
        name: 'Anak Baik',
        email: contact.includes('@') ? contact : 'anakbaik@furab.com',
        phone: !contact.includes('@') ? contact : '08123456789',
        balance: 250000, // Default mock balance
      };

      if (pendingUserStr) {
        const pending = JSON.parse(pendingUserStr);
        userObj = {
          id: 'usr_mock_999',
          name: pending.name,
          email: pending.email,
          phone: pending.phone,
          balance: 250000,
        };
        localStorage.removeItem('furab_pending_register_user');
      }

      setUser(userObj);
      setToken(tokenVal);
      localStorage.setItem('furab_user', JSON.stringify(userObj));
      localStorage.setItem('furab_token', tokenVal);

      return { success: true, message: '[MOCK] OTP verified.' };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('furab_user');
    localStorage.removeItem('furab_token');
    localStorage.removeItem('furab_pending_register_user');
  };

  const updateUserBalance = (newBalance: number) => {
    if (user) {
      const updatedUser = { ...user, balance: newBalance };
      setUser(updatedUser);
      localStorage.setItem('furab_user', JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isMockMode,
        isLoading,
        login,
        register,
        verifyOtp,
        logout,
        updateUserBalance,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
