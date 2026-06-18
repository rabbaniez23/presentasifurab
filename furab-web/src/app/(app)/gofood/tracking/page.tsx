'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiFetch, getMockDB, saveMockDB } from '@/lib/api';
import { CheckCircle, Utensils } from 'lucide-react';

const STEPS = [
  { key: 'CONFIRMED', label: 'Pesanan Dikonfirmasi', desc: 'Restoran sedang memproses pesananmu' },
  { key: 'PREPARING', label: 'Sedang Dimasak', desc: 'Koki sedang menyiapkan makananmu' },
  { key: 'ON_DELIVERY', label: 'Dalam Pengiriman', desc: 'Driver menuju lokasimu' },
  { key: 'ARRIVED', label: 'Pesanan Tiba', desc: 'Pesananmu sudah sampai!' },
];

function FoodTrackingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId') || '';
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    if (!orderId) return;
    const db = getMockDB();
    const o = db.foodorders.find(x => x.id === orderId);
    if (o) setOrder(o);

    const interval = setInterval(async () => {
      try {
        const data = await apiFetch<any>(`/api/v1/foodorders/${orderId}`);
        setOrder(data);
        if (data.status === 'ARRIVED') {
          clearInterval(interval);
          setTimeout(() => router.push(`/gofood/complete?orderId=${orderId}`), 2000);
        }
      } catch {}
    }, 3000);
    return () => clearInterval(interval);
  }, [orderId, router]);

  const simulateNext = () => {
    const db = getMockDB();
    const idx = db.foodorders.findIndex(f => f.id === orderId);
    if (idx === -1) return;
    const order2 = ['CONFIRMED', 'PREPARING', 'ON_DELIVERY', 'ARRIVED', 'COMPLETED'];
    const cur = order2.indexOf(db.foodorders[idx].status);
    if (cur < order2.length - 1) {
      db.foodorders[idx].status = order2[cur + 1] as any;
      saveMockDB(db);
      setOrder({ ...db.foodorders[idx] });
      if (db.foodorders[idx].status === 'ARRIVED') {
        setTimeout(() => router.push(`/gofood/complete?orderId=${orderId}`), 1500);
      }
    }
  };

  const currentIdx = STEPS.findIndex(s => s.key === order?.status);

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      <div className="bg-[var(--color-primary)] border-b-4 border-black p-4">
        <h1 className="font-black text-xl uppercase">Tracking GoFood</h1>
        <p className="text-xs font-bold opacity-70">{order?.merchantName}</p>
      </div>

      <div className="flex-1 p-4 space-y-4">
        {/* Animated Icon */}
        <div className="bg-white neo-border rounded-xl p-6 neo-shadow flex flex-col items-center space-y-3">
          <div className="w-24 h-24 bg-[var(--color-primary)] neo-border rounded-full flex items-center justify-center animate-pulse">
            <Utensils className="w-12 h-12 stroke-[2]" />
          </div>
          <p className="font-black uppercase text-sm">{order?.status?.replace(/_/g,' ') || 'Loading...'}</p>
          {order?.driverName && <p className="text-xs font-bold text-gray-500">Driver: {order.driverName}</p>}
        </div>

        {/* Status Timeline */}
        <div className="bg-white neo-border rounded-xl p-4 neo-shadow">
          <p className="font-black text-xs uppercase tracking-widest mb-4 text-gray-500">Status Pesanan</p>
          <div className="space-y-4">
            {STEPS.map((step, idx) => {
              const done = idx <= currentIdx;
              const active = idx === currentIdx;
              return (
                <div key={step.key} className="flex items-start space-x-3">
                  <div className={`mt-1 w-5 h-5 rounded-full border-2 border-black flex items-center justify-center shrink-0 ${done ? 'bg-black' : 'bg-white'}`}>
                    {done && <CheckCircle className="w-3 h-3 text-white fill-white stroke-0" />}
                  </div>
                  <div>
                    <p className={`text-sm font-black uppercase ${done ? 'text-black' : 'text-gray-300'}`}>{step.label}</p>
                    {active && <p className="text-xs font-bold text-gray-500">{step.desc}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button onClick={simulateNext}
          className="w-full bg-[var(--color-accent)] neo-border rounded-xl py-3 font-black text-sm uppercase neo-shadow neo-shadow-hover">
          ⏭️ Simulasi Status Berikutnya (Demo)
        </button>
      </div>
    </div>
  );
}

export default function GoFoodTrackingPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-full"><p className="font-black uppercase">Loading...</p></div>}>
      <FoodTrackingContent />
    </Suspense>
  );
}
