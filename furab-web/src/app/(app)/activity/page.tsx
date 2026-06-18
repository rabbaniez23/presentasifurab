'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getMockDB } from '@/lib/api';
import { Bike, Utensils, ChevronRight } from 'lucide-react';

const statusColor: Record<string, string> = {
  COMPLETED: 'bg-[var(--color-secondary)]',
  CANCELLED: 'bg-red-200',
  PENDING: 'bg-yellow-100',
  ASSIGNED: 'bg-blue-100',
  ON_THE_WAY: 'bg-blue-200',
  CONFIRMED: 'bg-blue-100',
  PREPARING: 'bg-yellow-100',
  ON_DELIVERY: 'bg-blue-200',
  ARRIVED: 'bg-green-100',
};

export default function ActivityPage() {
  const [activeTab, setActiveTab] = useState<'ride' | 'food'>('ride');
  const [rides, setRides] = useState<any[]>([]);
  const [foodOrders, setFoodOrders] = useState<any[]>([]);

  useEffect(() => {
    const db = getMockDB();
    setRides(db.rides);
    setFoodOrders(db.foodorders);
  }, []);

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      <div className="bg-white border-b-4 border-black p-4 sticky top-0 z-10">
        <h1 className="font-black text-xl uppercase tracking-tight">Riwayat Aktivitas</h1>
        <div className="flex mt-3 neo-border rounded-xl overflow-hidden">
          <button onClick={() => setActiveTab('ride')} className={`flex-1 py-2 text-xs font-black uppercase tracking-wider flex items-center justify-center space-x-1.5 ${activeTab === 'ride' ? 'bg-[var(--color-secondary)] border-r-2 border-black' : 'bg-white border-r-2 border-black'}`}>
            <Bike className="w-4 h-4 stroke-[2.5]" /><span>GoRide</span>
          </button>
          <button onClick={() => setActiveTab('food')} className={`flex-1 py-2 text-xs font-black uppercase tracking-wider flex items-center justify-center space-x-1.5 ${activeTab === 'food' ? 'bg-[var(--color-primary)]' : 'bg-white'}`}>
            <Utensils className="w-4 h-4 stroke-[2.5]" /><span>GoFood</span>
          </button>
        </div>
      </div>

      <div className="flex-1 p-4 space-y-3">
        {activeTab === 'ride' ? (
          rides.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 space-y-2">
              <Bike className="w-12 h-12 text-gray-300 stroke-[1.5]" />
              <p className="font-black uppercase text-gray-400">Belum ada perjalanan GoRide</p>
            </div>
          ) : rides.map(ride => (
            <Link key={ride.id} href={`/activity/${ride.id}`}>
              <div className="bg-white neo-border rounded-xl p-4 neo-shadow flex justify-between items-center hover:translate-y-[-1px] transition-transform mb-2">
                <div className="flex items-center space-x-3">
                  <div className="bg-[var(--color-secondary)] neo-border p-2 rounded-lg">
                    <Bike className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <div>
                    <p className="font-black text-sm">{ride.pickup} → {ride.dropoff}</p>
                    <p className="text-xs font-bold text-gray-400">{ride.createdAt}</p>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${statusColor[ride.status] || 'bg-gray-100'}`}>{ride.status}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="text-sm font-black">{formatRupiah(ride.price)}</span>
                  <ChevronRight className="w-4 h-4 stroke-[3]" />
                </div>
              </div>
            </Link>
          ))
        ) : (
          foodOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 space-y-2">
              <Utensils className="w-12 h-12 text-gray-300 stroke-[1.5]" />
              <p className="font-black uppercase text-gray-400">Belum ada pesanan GoFood</p>
            </div>
          ) : foodOrders.map(order => (
            <Link key={order.id} href={`/activity/${order.id}`}>
              <div className="bg-white neo-border rounded-xl p-4 neo-shadow flex justify-between items-center hover:translate-y-[-1px] transition-transform mb-2">
                <div className="flex items-center space-x-3">
                  <div className="bg-[var(--color-primary)] neo-border p-2 rounded-lg">
                    <Utensils className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <div>
                    <p className="font-black text-sm">{order.merchantName}</p>
                    <p className="text-xs font-bold text-gray-400">{order.createdAt}</p>
                    <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${statusColor[order.status] || 'bg-gray-100'}`}>{order.status}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="text-sm font-black">{formatRupiah(order.total)}</span>
                  <ChevronRight className="w-4 h-4 stroke-[3]" />
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
