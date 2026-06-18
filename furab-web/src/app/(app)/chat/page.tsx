'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getMockDB, apiFetch } from '@/lib/api';
import { MessageSquare, User, Bike } from 'lucide-react';

export default function ChatInboxPage() {
  const [chats, setChats] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const db = getMockDB();
    // Show active rides' driver chats + any existing chat rooms
    const activeRides = db.rides.filter(r => ['ASSIGNED','PICKING_UP','ON_THE_WAY'].includes(r.status));
    const rideChats = activeRides.map(r => ({
      roomId: `room_driver_${r.id}`,
      participantName: r.driverName || 'Driver',
      lastMessage: 'Ketuk untuk chat dengan driver',
      type: 'driver',
    }));
    const existingChats = db.chats.map(c => ({
      roomId: c.roomId,
      participantName: c.participantName,
      lastMessage: c.messages[c.messages.length - 1]?.text || 'Belum ada pesan',
      type: 'driver',
    }));
    // Merge, deduplicate by roomId
    const allMap = new Map<string, any>();
    [...rideChats, ...existingChats].forEach(c => allMap.set(c.roomId, c));
    setChats(Array.from(allMap.values()));
    setIsLoading(false);
  }, []);

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      <div className="bg-white border-b-4 border-black p-4 sticky top-0 z-10">
        <h1 className="font-black text-xl uppercase">Chat</h1>
        <p className="text-xs font-bold text-gray-500">Percakapan aktif dengan driver & merchant</p>
      </div>

      <div className="flex-1 p-4 space-y-3">
        {isLoading ? (
          [1,2].map(i => <div key={i} className="h-20 bg-gray-200 animate-pulse rounded-xl neo-border" />)
        ) : chats.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 space-y-3">
            <div className="bg-white neo-border p-6 rounded-2xl neo-shadow text-center space-y-2">
              <MessageSquare className="w-12 h-12 mx-auto text-gray-300 stroke-[1.5]" />
              <p className="font-black uppercase text-gray-400">Belum ada chat aktif</p>
              <p className="text-xs font-bold text-gray-400">Pesan GoRide untuk mulai chat dengan driver</p>
            </div>
            <Link href="/goride" className="bg-[var(--color-secondary)] neo-border rounded-xl py-3 px-6 font-black uppercase neo-shadow">Pesan GoRide</Link>
          </div>
        ) : (
          chats.map(chat => (
            <Link key={chat.roomId} href={`/chat/${chat.roomId}`}>
              <div className="bg-white neo-border rounded-xl p-4 neo-shadow flex items-center space-x-4 hover:translate-y-[-1px] transition-transform mb-2">
                <div className="bg-[var(--color-secondary)] neo-border p-3 rounded-xl shrink-0">
                  <Bike className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-sm">{chat.participantName}</p>
                  <p className="text-xs font-bold text-gray-500 truncate">{chat.lastMessage}</p>
                </div>
                <div className="bg-[var(--color-primary)] w-2.5 h-2.5 rounded-full neo-border shrink-0" />
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
