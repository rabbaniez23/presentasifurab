'use client';

import React from 'react';
import PhoneFrame from '@/components/PhoneFrame';

export default function DriverLayout({ children }: { children: React.ReactNode }) {
  return (
    <PhoneFrame showStatusBar={true} className="bg-[var(--color-background)]">
      <div className="flex-1 overflow-y-auto flex flex-col">
        {children}
      </div>
    </PhoneFrame>
  );
}
