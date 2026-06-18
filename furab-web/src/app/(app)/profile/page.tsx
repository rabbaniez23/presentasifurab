'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { User, Settings, CreditCard, HelpCircle, ChevronRight, LogOut, Truck } from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const menuItems = [
    { icon: Settings, label: 'Edit Akun', desc: 'Ubah nama, email, atau nomor HP', href: '/profile/settings', color: 'bg-[var(--color-accent)]' },
    { icon: CreditCard, label: 'Metode Pembayaran', desc: 'Kelola GoPay & kartu terhubung', href: '/gopay', color: 'bg-[var(--color-secondary)]' },
    { icon: HelpCircle, label: 'Pusat Bantuan', desc: 'FAQ & hubungi support', href: '#', color: 'bg-[var(--color-primary)]' },
    { icon: Truck, label: 'Driver Mode', desc: 'Beralih ke mode pengemudi', href: '/driver', color: 'bg-white' },
  ];

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      {/* Header */}
      <div className="bg-[var(--color-primary)] border-b-4 border-black p-6">
        <div className="flex items-center space-x-4">
          <div className="w-20 h-20 bg-[var(--color-accent)] neo-border rounded-2xl neo-shadow flex items-center justify-center text-3xl font-black">
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <h1 className="font-black text-xl uppercase leading-tight">{user?.name || 'Pengguna Furab'}</h1>
            <p className="text-xs font-bold opacity-70 mt-0.5">{user?.email || 'user@furab.com'}</p>
            <p className="text-xs font-bold opacity-70">{user?.phone || '+62 812 xxx xxxx'}</p>
            <span className="inline-block mt-1 bg-white neo-border px-2 py-0.5 text-[10px] font-black uppercase rounded-full">Member Aktif</span>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="px-4 py-3 grid grid-cols-3 gap-2">
        {[
          { label: 'GoRide', value: '12', unit: 'perjalanan' },
          { label: 'GoFood', value: '7', unit: 'pesanan' },
          { label: 'Rating', value: '4.9', unit: '⭐' },
        ].map(stat => (
          <div key={stat.label} className="bg-white neo-border rounded-xl p-3 neo-shadow text-center">
            <p className="font-black text-lg">{stat.value}</p>
            <p className="text-[10px] font-black uppercase text-gray-500">{stat.unit}</p>
            <p className="text-[10px] font-bold text-gray-400">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Menu Items */}
      <div className="flex-1 px-4 pb-4 space-y-2">
        <p className="font-black text-xs uppercase tracking-widest text-gray-500 mb-3">Pengaturan</p>
        {menuItems.map(item => {
          const Icon = item.icon;
          return (
            <Link key={item.label} href={item.href}>
              <div className="bg-white neo-border rounded-xl p-4 neo-shadow flex items-center justify-between hover:translate-y-[-1px] transition-transform mb-2">
                <div className="flex items-center space-x-3">
                  <div className={`${item.color} neo-border p-2 rounded-xl`}>
                    <Icon className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <div>
                    <p className="font-black text-sm">{item.label}</p>
                    <p className="text-xs font-bold text-gray-400">{item.desc}</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 stroke-[2.5] text-gray-400" />
              </div>
            </Link>
          );
        })}

        {/* Logout */}
        <button onClick={handleLogout} className="w-full bg-red-100 neo-border border-red-400 rounded-xl p-4 neo-shadow flex items-center space-x-3 hover:translate-y-[-1px] transition-transform">
          <div className="bg-red-400 neo-border p-2 rounded-xl">
            <LogOut className="w-5 h-5 stroke-[2.5] text-white" />
          </div>
          <div className="text-left">
            <p className="font-black text-sm text-red-700">Keluar</p>
            <p className="text-xs font-bold text-red-400">Logout dari akun Furab</p>
          </div>
        </button>
      </div>
    </div>
  );
}
