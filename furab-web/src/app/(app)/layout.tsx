'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import PhoneFrame from '@/components/PhoneFrame';
import { Home, ClipboardList, MessageSquare, User } from 'lucide-react';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const navItems = [
    { name: 'Beranda', path: '/home', icon: Home },
    { name: 'Aktivitas', path: '/activity', icon: ClipboardList },
    { name: 'Chat', path: '/chat', icon: MessageSquare },
    { name: 'Profil', path: '/profile', icon: User },
  ];

  return (
    <PhoneFrame showStatusBar={true} className="bg-[var(--color-background)]">
      {/* Scrollable Page Content */}
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>

      {/* Bottom Nav Bar */}
      <nav className="h-20 bg-white border-t-4 border-black flex justify-around items-center px-2 shrink-0">
        {navItems.map((item) => {
          const Icon = item.icon;
          // Check if active: exact match or starts with path
          const isActive = pathname === item.path || pathname.startsWith(item.path + '/');
          
          return (
            <Link key={item.path} href={item.path} className="flex flex-col items-center justify-center flex-1 py-1">
              <div
                className={`flex flex-col items-center justify-center p-2 rounded-xl border-2 transition-all duration-200 ${
                  isActive
                    ? 'bg-[var(--color-primary)] border-black translate-y-[-2px] shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                    : 'border-transparent text-gray-500 hover:text-black'
                }`}
              >
                <Icon className={`w-5 h-5 stroke-[2.5] ${isActive ? 'text-black' : ''}`} />
                <span className="text-[10px] font-black uppercase mt-0.5 tracking-tight">
                  {item.name}
                </span>
              </div>
            </Link>
          );
        })}
      </nav>
    </PhoneFrame>
  );
}
