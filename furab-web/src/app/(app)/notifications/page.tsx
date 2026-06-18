'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getMockDB } from '@/lib/api';
import { ArrowLeft, Bell, Bike, Utensils, CreditCard, Tag } from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
  ride: <Bike className="w-5 h-5 stroke-[2.5]" />,
  food: <Utensils className="w-5 h-5 stroke-[2.5]" />,
  wallet: <CreditCard className="w-5 h-5 stroke-[2.5]" />,
  promo: <Tag className="w-5 h-5 stroke-[2.5]" />,
  general: <Bell className="w-5 h-5 stroke-[2.5]" />,
};

const colorMap: Record<string, string> = {
  ride: 'bg-[var(--color-secondary)]',
  food: 'bg-[var(--color-primary)]',
  wallet: 'bg-[var(--color-accent)]',
  promo: 'bg-[var(--color-primary)]',
  general: 'bg-white',
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const db = getMockDB();
    setNotifications(db.notifications);
    setIsLoading(false);
  }, []);

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      <div className="bg-white border-b-4 border-black p-4 flex items-center space-x-3 sticky top-0 z-10">
        <Link href="/home" className="bg-[var(--color-background)] neo-border p-2 rounded-xl neo-shadow">
          <ArrowLeft className="w-5 h-5 stroke-[3]" />
        </Link>
        <h1 className="font-black text-xl uppercase tracking-tight">Notifikasi</h1>
      </div>

      <div className="flex-1 p-4 space-y-3">
        {isLoading ? (
          [1, 2, 3].map(i => (
            <div key={i} className="h-20 bg-gray-200 animate-pulse rounded-xl neo-border" />
          ))
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 space-y-2">
            <Bell className="w-12 h-12 text-gray-300 stroke-[1.5]" />
            <p className="font-black uppercase text-gray-400">Tidak ada notifikasi</p>
          </div>
        ) : (
          notifications.map(notif => (
            <div key={notif.id} className="bg-white neo-border rounded-xl p-4 neo-shadow flex items-start space-x-3">
              <div className={`${colorMap[notif.type] || 'bg-white'} neo-border p-2 rounded-xl shrink-0`}>
                {iconMap[notif.type] || iconMap.general}
              </div>
              <div className="flex-1">
                <p className="font-black text-sm uppercase">{notif.title}</p>
                <p className="text-xs font-semibold text-gray-600 mt-0.5">{notif.body}</p>
                <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase">{notif.time}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
