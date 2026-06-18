'use client';

import React, { useState, useRef, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import PhoneFrame from '@/components/PhoneFrame';
import { useAuth } from '@/context/AuthContext';
import { ArrowLeft, KeyRound } from 'lucide-react';

function OTPContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { verifyOtp, isMockMode } = useAuth();
  
  const contact = searchParams.get('contact') || '';
  
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Focus first input on mount
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleChange = (element: HTMLInputElement, index: number) => {
    const val = element.value;
    if (isNaN(Number(val))) return; // only allow numbers

    const newOtp = [...otp];
    newOtp[index] = val;
    setOtp(newOtp);

    // Auto focus next input
    if (val !== '' && index < 5) {
      if (inputRefs.current[index + 1]) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    // Backspace handles moving to previous input
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      if (inputRefs.current[index - 1]) {
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').slice(0, 6).split('');
    const newOtp = [...otp];
    
    pasteData.forEach((char, index) => {
      if (!isNaN(Number(char)) && index < 6) {
        newOtp[index] = char;
        if (inputRefs.current[index]) {
          inputRefs.current[index]!.value = char;
        }
      }
    });
    
    setOtp(newOtp);
    
    // Focus last filled input
    const lastFocusIndex = Math.min(pasteData.length, 5);
    if (inputRefs.current[lastFocusIndex]) {
      inputRefs.current[lastFocusIndex]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpCode = otp.join('');
    
    if (otpCode.length !== 6) {
      setError('Please enter all 6 digits.');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await verifyOtp(contact, otpCode);
      if (res.success) {
        setSuccess(res.message);
        // Wait 1 second for visual feedback, then redirect to Home
        setTimeout(() => {
          router.push('/home');
        }, 1000);
      } else {
        setError(res.message || 'Verification failed. Please check the code.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during verification.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col p-6 bg-[var(--color-background)]">
      
      {/* Header Navigation */}
      <div className="flex items-center space-x-3 mb-8">
        <Link href="/login" className="bg-white neo-border p-2 rounded-xl neo-shadow hover:scale-105 transition-transform">
          <ArrowLeft className="w-5 h-5 stroke-[3]" />
        </Link>
        <span className="font-black text-xl uppercase tracking-tight">OTP Verification</span>
      </div>

      {/* Hero */}
      <div className="mb-6">
        <h2 className="text-3xl font-black uppercase tracking-tight text-black leading-tight">
          Verify Contact
        </h2>
        <p className="text-sm font-semibold text-gray-600 mt-1">
          We sent a 6-digit OTP code to <span className="text-black font-bold break-all">{contact || 'your contact'}</span>.
        </p>
      </div>

      {/* OTP Form */}
      <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between">
        <div className="space-y-6">
          
          {error && (
            <div className="bg-[#FFD2D2] text-red-800 font-bold p-3 rounded-lg border-2 border-red-800 text-sm">
              ⚠️ {error}
            </div>
          )}

          {success && (
            <div className="bg-[var(--color-secondary)] text-black font-bold p-3 rounded-lg border-2 border-black text-sm">
              ✅ {success} Redirecting...
            </div>
          )}

          {/* 6 digits input boxes */}
          <div className="flex justify-between gap-1 sm:gap-2">
            {otp.map((digit, idx) => (
              <input
                key={idx}
                type="text"
                maxLength={1}
                value={digit}
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                onChange={(e) => handleChange(e.target, idx)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                onPaste={idx === 0 ? handlePaste : undefined}
                className="w-11 h-14 bg-white neo-border text-center text-xl font-black rounded-xl focus:outline-none focus:bg-yellow-50 focus:ring-2 focus:ring-black transition-all"
                disabled={isLoading}
              />
            ))}
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 uppercase">
              Didn't receive code?
            </span>
            <button
              type="button"
              className="text-xs font-black text-black uppercase underline hover:opacity-85"
            >
              Resend Code
            </button>
          </div>

          {isMockMode && (
            <div className="bg-[var(--color-accent)] text-black font-extrabold p-3 rounded-xl border-2 border-black text-xs space-y-1">
              <div className="flex items-center space-x-1.5 uppercase">
                <KeyRound size={14} className="stroke-[2.5]" />
                <span>Demo / Mock Mode Active</span>
              </div>
              <p className="font-semibold opacity-90 text-[10px]">
                Enter any 6 digits (e.g. 000000) to login since the backend is offline.
              </p>
            </div>
          )}

        </div>

        {/* Action Button */}
        <div className="pt-6">
          <button
            type="submit"
            disabled={isLoading || otp.join('').length !== 6}
            className="w-full bg-[var(--color-secondary)] hover:bg-green-400 disabled:bg-gray-200 text-black font-black text-lg py-4 px-6 rounded-xl neo-border neo-shadow neo-shadow-hover text-center uppercase tracking-wider flex items-center justify-center space-x-2"
          >
            <span>{isLoading ? 'Verifying...' : 'Verify & Continue'}</span>
          </button>
          
          <p className="text-center text-xs font-bold text-gray-500 mt-4 uppercase">
            Incorrect details?{' '}
            <Link href="/login" className="text-black underline font-black">
              Go Back
            </Link>
          </p>
        </div>
      </form>

    </div>
  );
}

export default function OTPPage() {
  return (
    <PhoneFrame showStatusBar={true}>
      <Suspense fallback={
        <div className="flex-1 flex items-center justify-center">
          <span className="font-bold uppercase tracking-wider">Loading...</span>
        </div>
      }>
        <OTPContent />
      </Suspense>
    </PhoneFrame>
  );
}
