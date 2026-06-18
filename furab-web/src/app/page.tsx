import React from 'react';
import Link from 'next/link';
import PhoneFrame from '@/components/PhoneFrame';
import { Bike, Utensils, CreditCard } from 'lucide-react';

export default function WelcomePage() {
  return (
    <PhoneFrame showStatusBar={true}>
      <div className="flex-1 flex flex-col justify-between p-6 bg-[var(--color-background)]">
        
        {/* Top Space / Brand Info */}
        <div className="flex-1 flex flex-col justify-center items-center text-center space-y-6">
          {/* Animated Hero Card */}
          <div className="bg-[var(--color-primary)] neo-border p-6 rounded-2xl w-full neo-shadow relative overflow-hidden rotate-[-2deg] hover:rotate-0 transition-transform duration-300">
            {/* Decorative Badges */}
            <div className="absolute top-2 right-2 bg-[var(--color-accent)] text-xs font-black px-2 py-0.5 neo-border rotate-[8deg]">
              SUPER APP
            </div>
            
            <h1 className="text-5xl font-black tracking-tighter text-black uppercase mt-2">
              FURAB.
            </h1>
            <p className="text-sm font-bold uppercase tracking-wider text-black/80 mt-1">
              One App to Rule Them All
            </p>
          </div>

          {/* Feature Badges list */}
          <div className="w-full space-y-3 pt-4">
            <div className="bg-white neo-border p-3 rounded-xl flex items-center space-x-4 neo-shadow rotate-[1deg] hover:scale-102 transition-transform">
              <div className="bg-[var(--color-secondary)] p-2 rounded-lg neo-border">
                <Bike className="w-6 h-6 stroke-[3]" />
              </div>
              <div className="text-left">
                <h4 className="font-extrabold text-sm uppercase">GoRide</h4>
                <p className="text-xs text-gray-600 font-semibold">Get around the city swiftly</p>
              </div>
            </div>

            <div className="bg-white neo-border p-3 rounded-xl flex items-center space-x-4 neo-shadow rotate-[-1deg] hover:scale-102 transition-transform">
              <div className="bg-[var(--color-primary)] p-2 rounded-lg neo-border">
                <Utensils className="w-6 h-6 stroke-[3]" />
              </div>
              <div className="text-left">
                <h4 className="font-extrabold text-sm uppercase">GoFood</h4>
                <p className="text-xs text-gray-600 font-semibold">Craving satisfied in minutes</p>
              </div>
            </div>

            <div className="bg-white neo-border p-3 rounded-xl flex items-center space-x-4 neo-shadow rotate-[2deg] hover:scale-102 transition-transform">
              <div className="bg-[var(--color-accent)] p-2 rounded-lg neo-border">
                <CreditCard className="w-6 h-6 stroke-[3]" />
              </div>
              <div className="text-left">
                <h4 className="font-extrabold text-sm uppercase">GoPay</h4>
                <p className="text-xs text-gray-600 font-semibold">Safe, instant digital wallet</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4 pt-4 shrink-0">
          <Link href="/login" className="block">
            <button className="w-full bg-[var(--color-accent)] hover:bg-yellow-400 text-black font-black text-lg py-4 px-6 rounded-xl neo-border neo-shadow neo-shadow-hover text-center uppercase tracking-wider">
              Login Account
            </button>
          </Link>
          
          <Link href="/register" className="block">
            <button className="w-full bg-white hover:bg-gray-50 text-black font-black text-lg py-4 px-6 rounded-xl neo-border neo-shadow neo-shadow-hover text-center uppercase tracking-wider">
              Create Account
            </button>
          </Link>
          
          <p className="text-center text-xs font-bold text-gray-500 pt-2 uppercase">
            By signing up, you agree to our Terms & Conditions.
          </p>
        </div>

      </div>
    </PhoneFrame>
  );
}
