'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { apiFetch, getMockDB } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { ArrowLeft, Bike, MapPin, Power, TrendingUp, Package } from 'lucide-react';

export default function DriverHomePage() {
  const { user } = useAuth();
  const [isOnline, setIsOnline] = useState(false);
  const [pendingOrders, setPendingOrders] = useState<any[]>([]);
  const [earnings, setEarnings] = useState(0);
  const [isToggling, setIsToggling] = useState(false);

  useEffect(() => {
    const db = getMockDB();
    // Show only PENDING rides (waiting for driver)
    const pending = db.rides.filter(r => r.status === 'PENDING');
    setPendingOrders(pending);
    // Calculate mock earnings from completed rides
    const completed = db.rides.filter(r => r.status === 'COMPLETED');
    setEarnings(completed.reduce((sum, r) => sum + (r.price || 0) * 0.8, 0));
  }, [isOnline]);

  const toggleOnline = async () => {
    setIsToggling(true);
    try {
      if (!isOnline) {
        await apiFetch('/api/v1/drivers', {
          method: 'POST',
          body: JSON.stringify({ user_id: user?.id, status: 'ONLINE' }),
        });
      }
      await apiFetch(`/api/v1/drivers/${user?.id}/location`, {
        method: 'PUT',
        body: JSON.stringify({ latitude: -6.2088, longitude: 106.8456, status: isOnline ? 'OFFLINE' : 'ONLINE' }),
      });
      setIsOnline(o => !o);
    } finally { setIsToggling(false); }
  };

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      {/* Header */}
      <div className={`border-b-4 border-black p-4 ${isOnline ? 'bg-[var(--color-secondary)]' : 'bg-gray-200'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Link href="/profile" className="bg-white neo-border p-2 rounded-xl neo-shadow">
              <ArrowLeft className="w-5 h-5 stroke-[3]" />
            </Link>
            <div>
              <h1 className="font-black text-xl uppercase">Driver Mode</h1>
              <p className="text-xs font-bold opacity-70">Halo, {user?.name || 'Driver'}!</p>
            </div>
          </div>
          {/* Online/Offline Toggle */}
          <button
            onClick={toggleOnline}
            disabled={isToggling}
            className={`flex items-center space-x-2 neo-border px-4 py-2 rounded-xl neo-shadow font-black text-sm uppercase transition-all ${isOnline ? 'bg-[var(--color-secondary)]' : 'bg-white'}`}
          >
            <Power className={`w-4 h-4 stroke-[2.5] ${isOnline ? 'text-green-700' : 'text-gray-400'}`} />
            <span>{isToggling ? '...' : isOnline ? 'Online' : 'Offline'}</span>
          </button>
        </div>

        {/* Status indicator */}
        <div className={`mt-3 flex items-center space-x-2 px-3 py-2 rounded-xl neo-border ${isOnline ? 'bg-white' : 'bg-gray-100'}`}>
          <div className={`w-3 h-3 rounded-full border border-black ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
          <p className="text-xs font-black uppercase">{isOnline ? 'Kamu sedang online — siap menerima order' : 'Kamu sedang offline'}</p>
        </div>
      </div>

      <div className="flex-1 p-4 space-y-4">
        {/* Earnings Today */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[var(--color-accent)] neo-border rounded-xl p-4 neo-shadow">
            <div className="flex items-center space-x-2 mb-1">
              <TrendingUp className="w-4 h-4 stroke-[2.5]" />
              <p className="text-xs font-black uppercase">Penghasilan</p>
            </div>
            <p className="font-black text-lg">{formatRupiah(earnings)}</p>
            <p className="text-[10px] font-bold text-gray-500">Hari ini</p>
          </div>
          <div className="bg-white neo-border rounded-xl p-4 neo-shadow">
            <div className="flex items-center space-x-2 mb-1">
              <Bike className="w-4 h-4 stroke-[2.5]" />
              <p className="text-xs font-black uppercase">Trip</p>
            </div>
            <p className="font-black text-lg">{getMockDB().rides.filter(r => r.status === 'COMPLETED').length}</p>
            <p className="text-[10px] font-bold text-gray-500">Selesai hari ini</p>
          </div>
        </div>

        {/* Map placeholder */}
        <div className="bg-white neo-border rounded-xl overflow-hidden neo-shadow">
          <div className="h-32 bg-gradient-to-br from-green-100 to-blue-100 flex items-center justify-center relative">
            <MapPin className="w-8 h-8 text-green-700 stroke-[2] animate-bounce" />
            <div className="absolute bottom-2 left-2 bg-white neo-border px-2 py-1 text-[10px] font-black uppercase rounded">Jakarta Pusat</div>
            {isOnline && (
              <div className="absolute top-2 right-2 bg-[var(--color-secondary)] neo-border px-2 py-1 text-[10px] font-black uppercase rounded animate-pulse">Menunggu Order...</div>
            )}
          </div>
        </div>

        {/* Pending Orders */}
        {isOnline && (
          <div className="space-y-3">
            <p className="font-black text-xs uppercase tracking-widest text-gray-500">Order Masuk</p>
            {pendingOrders.length === 0 ? (
              <div className="bg-white neo-border rounded-xl p-6 neo-shadow text-center">
                <Package className="w-10 h-10 mx-auto text-gray-300 stroke-[1.5] mb-2" />
                <p className="font-black text-sm uppercase text-gray-400">Belum ada order masuk</p>
                <p className="text-xs font-bold text-gray-400 mt-1">Tunggu sebentar, order akan muncul di sini</p>
              </div>
            ) : pendingOrders.map(order => (
              <div key={order.id} className="bg-[var(--color-secondary)] neo-border rounded-xl p-4 neo-shadow">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <p className="font-black text-sm">{order.pickup}</p>
                    <p className="text-xs font-bold text-gray-600">→ {order.dropoff}</p>
                    <p className="font-black text-base">{formatRupiah(order.price)}</p>
                  </div>
                  <Link href={`/driver/order?rideId=${order.id}`}
                    className="bg-black text-white neo-border rounded-xl px-4 py-2 text-xs font-black uppercase neo-shadow">
                    Ambil
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {!isOnline && (
          <div className="bg-white neo-border rounded-xl p-6 neo-shadow text-center space-y-3">
            <Power className="w-12 h-12 mx-auto text-gray-300 stroke-[1.5]" />
            <p className="font-black text-sm uppercase text-gray-400">Aktifkan mode online untuk menerima order</p>
            <button onClick={toggleOnline} disabled={isToggling}
              className="bg-[var(--color-secondary)] neo-border rounded-xl py-3 px-8 font-black uppercase text-sm neo-shadow neo-shadow-hover">
              {isToggling ? '...' : 'Go Online'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
