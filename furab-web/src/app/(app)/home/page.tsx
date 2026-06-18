'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { apiFetch, getMockDB, saveMockDB } from '@/lib/api';
import { Bike, Utensils, CreditCard, Tag, Bell, Zap, ChevronRight } from 'lucide-react';

export default function HomePage() {
  const { user, logout } = useAuth();
  const [balance, setBalance] = useState<number | null>(null);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const db = getMockDB();
        setBalance(db.wallet.balance);
        const allActivity = [
          ...db.rides.slice(0, 3).map(r => ({ type: 'ride', ...r })),
          ...db.foodorders.slice(0, 2).map(f => ({ type: 'food', ...f })),
        ].sort((a, b) => (a.createdAt > b.createdAt ? -1 : 1)).slice(0, 3);
        setRecentActivity(allActivity);
      } catch {
        setBalance(250000);
        setRecentActivity([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  const mainMenus = [
    { name: 'GoRide', href: '/goride', icon: Bike, color: 'bg-[var(--color-secondary)]' },
    { name: 'GoFood', href: '/gofood', icon: Utensils, color: 'bg-[var(--color-primary)]' },
    { name: 'GoPay', href: '/gopay', icon: CreditCard, color: 'bg-[var(--color-accent)]' },
    { name: 'Promo', href: '/promo', icon: Tag, color: 'bg-white' },
  ];

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      {/* Header */}
      <div className="bg-[var(--color-accent)] border-b-4 border-black p-4">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-black uppercase tracking-wider opacity-70">Selamat datang,</p>
            <h2 className="text-xl font-black uppercase truncate max-w-[200px]">{user?.name || 'Pengguna Furab'}</h2>
          </div>
          <Link href="/notifications" className="bg-white neo-border p-2 rounded-xl neo-shadow relative">
            <Bell className="w-5 h-5 stroke-[2.5]" />
            <span className="absolute -top-1 -right-1 bg-[var(--color-primary)] text-black text-[8px] font-black w-4 h-4 flex items-center justify-center rounded-full border border-black">2</span>
          </Link>
        </div>

        {/* GoPay Balance Card */}
        <div className="mt-4 bg-white neo-border rounded-xl p-4 neo-shadow">
          <p className="text-xs font-black uppercase tracking-wider text-gray-500">Saldo GoPay</p>
          {isLoading ? (
            <div className="h-8 w-40 bg-gray-200 animate-pulse rounded-lg mt-1" />
          ) : (
            <p className="text-2xl font-black tracking-tight">{formatRupiah(balance ?? 0)}</p>
          )}
          <div className="flex space-x-2 mt-3">
            <Link href="/gopay/topup" className="flex-1 bg-[var(--color-secondary)] neo-border rounded-lg py-2 text-center text-xs font-black uppercase hover:translate-y-[-1px] transition-transform neo-shadow">
              Top Up
            </Link>
            <Link href="/gopay/transfer" className="flex-1 bg-[var(--color-primary)] neo-border rounded-lg py-2 text-center text-xs font-black uppercase hover:translate-y-[-1px] transition-transform neo-shadow">
              Transfer
            </Link>
            <Link href="/gopay/history" className="flex-1 bg-white neo-border rounded-lg py-2 text-center text-xs font-black uppercase hover:translate-y-[-1px] transition-transform neo-shadow">
              Riwayat
            </Link>
          </div>
        </div>
      </div>

      {/* Main Menu Grid */}
      <div className="p-4">
        <h3 className="font-black uppercase text-xs tracking-widest mb-3 text-gray-500">Layanan</h3>
        <div className="grid grid-cols-4 gap-2">
          {mainMenus.map(menu => {
            const Icon = menu.icon;
            return (
              <Link key={menu.name} href={menu.href} className="flex flex-col items-center space-y-2">
                <div className={`w-14 h-14 ${menu.color} neo-border rounded-xl flex items-center justify-center neo-shadow neo-shadow-hover`}>
                  <Icon className="w-7 h-7 stroke-[2.5]" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-tight">{menu.name}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Flash Sale / Promo Banner */}
      <div className="px-4 mb-4">
        <Link href="/promo">
          <div className="bg-[var(--color-primary)] neo-border rounded-xl p-4 neo-shadow flex items-center justify-between hover:translate-y-[-2px] transition-transform">
            <div className="flex items-center space-x-3">
              <div className="bg-white neo-border rounded-lg p-2">
                <Zap className="w-5 h-5 stroke-[3]" />
              </div>
              <div>
                <p className="font-black text-sm uppercase">Promo Hari Ini!</p>
                <p className="text-xs font-bold opacity-75">Diskon GoRide hingga 50%</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 stroke-[3]" />
          </div>
        </Link>
      </div>

      {/* Recent Activity */}
      <div className="px-4 pb-6">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-black uppercase text-xs tracking-widest text-gray-500">Aktivitas Terbaru</h3>
          <Link href="/activity" className="text-xs font-black uppercase underline">Lihat semua</Link>
        </div>

        {recentActivity.length === 0 ? (
          <div className="bg-white neo-border rounded-xl p-6 text-center neo-shadow">
            <p className="font-black text-sm uppercase text-gray-400">Belum ada aktivitas.</p>
            <p className="text-xs font-bold text-gray-400 mt-1">Pesan GoRide atau GoFood pertamamu!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {recentActivity.map((item) => (
              <Link key={item.id} href={`/activity/${item.id}`}>
                <div className="bg-white neo-border rounded-xl p-3 neo-shadow flex justify-between items-center hover:translate-y-[-1px] transition-transform">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg neo-border ${item.type === 'ride' ? 'bg-[var(--color-secondary)]' : 'bg-[var(--color-primary)]'}`}>
                      {item.type === 'ride' ? <Bike className="w-4 h-4 stroke-[2.5]" /> : <Utensils className="w-4 h-4 stroke-[2.5]" />}
                    </div>
                    <div>
                      <p className="font-black text-xs uppercase">{item.type === 'ride' ? `${item.pickup} → ${item.dropoff}` : item.merchantName}</p>
                      <p className="text-[10px] font-bold text-gray-400 uppercase">{item.status}</p>
                    </div>
                  </div>
                  <span className="text-xs font-black">
                    {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(item.price || item.total || 0)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
