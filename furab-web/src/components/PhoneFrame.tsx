'use client';

import React from 'react';
import { Wifi, Battery, Signal } from 'lucide-react';

interface PhoneFrameProps {
  children: React.ReactNode;
  showStatusBar?: boolean;
  className?: string;
}

export default function PhoneFrame({ children, showStatusBar = true, className = '' }: PhoneFrameProps) {
  // Hardcoded time for status bar
  const currentTime = '19:54';

  return (
    <div className="min-h-screen w-full bg-[#F5EBE6] flex items-center justify-center p-0 md:p-6 select-none">
      {/* Mobile container: full screen on mobile, phone-sized card with shadow on desktop */}
      <div className={`w-full h-screen md:h-[840px] md:max-w-[400px] bg-[var(--color-background)] border-0 md:border-4 md:border-black md:rounded-[36px] overflow-hidden flex flex-col relative md:shadow-[8px_8px_0px_0px_#000]`}>
        
        {/* Status Bar */}
        {showStatusBar && (
          <div className="h-10 bg-white border-b-2 border-black flex items-center justify-between px-6 text-sm font-black tracking-tight shrink-0">
            <span>{currentTime}</span>
            {/* Speaker/Camera Notch on Desktop */}
            <div className="hidden md:block w-24 h-4 bg-black rounded-b-xl absolute top-0 left-1/2 -translate-x-1/2"></div>
            <div className="flex items-center space-x-1.5">
              <Signal size={14} className="stroke-[3]" />
              <Wifi size={14} className="stroke-[3]" />
              <Battery size={16} className="stroke-[3]" />
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className={`flex-1 overflow-y-auto flex flex-col ${className}`}>
          {children}
        </div>
        
        {/* Home Indicator / Bottom Bar */}
        <div className="h-6 bg-white border-t-2 border-black flex items-center justify-center shrink-0">
          <div className="w-28 h-1.5 bg-black rounded-full"></div>
        </div>

      </div>
    </div>
  );
}
