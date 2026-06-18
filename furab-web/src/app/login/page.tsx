'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import PhoneFrame from '@/components/PhoneFrame';
import { useAuth } from '@/context/AuthContext';
import { ArrowLeft, Mail, Lock } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact) {
      setError('Please enter your email or phone number.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Trigger the passwordless OTP generation under the hood
      const res = await login(contact);
      if (res.success) {
        // Redirect to OTP verification with the contact info in query params
        router.push(`/otp?contact=${encodeURIComponent(res.contact)}`);
      } else {
        setError(res.message || 'Login failed. Please try again.');
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PhoneFrame showStatusBar={true}>
      <div className="flex-1 flex flex-col p-6 bg-[var(--color-background)]">
        
        {/* Header Navigation */}
        <div className="flex items-center space-x-3 mb-8">
          <Link href="/" className="bg-white neo-border p-2 rounded-xl neo-shadow hover:scale-105 transition-transform">
            <ArrowLeft className="w-5 h-5 stroke-[3]" />
          </Link>
          <span className="font-black text-xl uppercase tracking-tight">Login</span>
        </div>

        {/* Brand/Hero section */}
        <div className="mb-6">
          <h2 className="text-3xl font-black uppercase tracking-tight text-black leading-tight">
            Welcome Back!
          </h2>
          <p className="text-sm font-semibold text-gray-600 mt-1">
            Sign in to access GoRide, GoFood, & GoPay.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between">
          <div className="space-y-4">
            
            {error && (
              <div className="bg-[#FFD2D2] text-red-800 font-bold p-3 rounded-lg border-2 border-red-800 text-sm">
                ⚠️ {error}
              </div>
            )}

            {/* Email/Phone Input */}
            <div className="space-y-2">
              <label className="block text-xs font-black uppercase tracking-wider text-black">
                Email or Phone Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                  <Mail className="h-5 w-5 text-gray-500 stroke-[2.5]" />
                </span>
                <input
                  type="text"
                  placeholder="name@email.com or +62..."
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  className="w-full bg-white neo-border p-3 pl-10 rounded-xl font-bold placeholder-gray-400 focus:outline-none focus:bg-yellow-50 focus:ring-2 focus:ring-black transition-all"
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-black uppercase tracking-wider text-black">
                  Password
                </label>
                <a href="#" className="text-xs font-bold text-gray-500 uppercase underline hover:text-black">
                  Forgot?
                </a>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                  <Lock className="h-5 w-5 text-gray-500 stroke-[2.5]" />
                </span>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white neo-border p-3 pl-10 rounded-xl font-bold placeholder-gray-400 focus:outline-none focus:bg-yellow-50 focus:ring-2 focus:ring-black transition-all"
                  disabled={isLoading}
                />
              </div>
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-tight">
                *Note: A secure OTP code will be sent to confirm your login.
              </p>
            </div>

          </div>

          {/* Action Button */}
          <div className="pt-6">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[var(--color-accent)] hover:bg-yellow-400 disabled:bg-gray-200 text-black font-black text-lg py-4 px-6 rounded-xl neo-border neo-shadow neo-shadow-hover text-center uppercase tracking-wider flex items-center justify-center space-x-2"
            >
              <span>{isLoading ? 'Processing...' : 'Send OTP Code'}</span>
            </button>
            
            <p className="text-center text-xs font-bold text-gray-500 mt-4 uppercase">
              Don't have an account?{' '}
              <Link href="/register" className="text-black underline font-black">
                Register
              </Link>
            </p>
          </div>
        </form>

      </div>
    </PhoneFrame>
  );
}
