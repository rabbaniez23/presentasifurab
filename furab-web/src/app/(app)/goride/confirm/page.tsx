'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { ArrowLeft, MapPin, CreditCard, Banknote, Bike } from 'lucide-react';

function ConfirmContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pickup = searchParams.get('pickup') || '';
  const dropoff = searchParams.get('dropoff') || '';

  const [pricing, setPricing] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState<'GoPay' | 'Cash'>('GoPay');
  const [isLoading, setIsLoading] = useState(true);
  const [isOrdering, setIsOrdering] = useState(false);

  useEffect(() => {
    async function fetchPrice() {
      try {
        const data = await apiFetch<any>('/api/v1/prices/estimate', {
          method: 'POST',
          body: JSON.stringify({ pickup, dropoff }),
        });
        setPricing(data);
      } finally {
        setIsLoading(false);
      }
    }
    if (pickup && dropoff) fetchPrice();
  }, [pickup, dropoff]);

  const handleOrder = async () => {
    setIsOrdering(true);
    try {
      const ride = await apiFetch<any>('/api/v1/rides', {
        method: 'POST',
        body: JSON.stringify({
          pickup,
          dropoff,
          price: pricing?.estimate_price || 15000,
          payment_method: paymentMethod,
        }),
      });
      // Trigger matching service
      await apiFetch('/api/v1/matchs', { method: 'POST', body: JSON.stringify({ ride_id: ride.id }) });
      router.push(`/goride/searching?rideId=${ride.id}`);
    } catch (err: any) {
      alert(err.message || 'Gagal membuat pesanan');
      setIsOrdering(false);
    }
  };

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      <div className="bg-[var(--color-secondary)] border-b-4 border-black p-4 flex items-center space-x-3">
        <Link href="/goride" className="bg-white neo-border p-2 rounded-xl neo-shadow">
          <ArrowLeft className="w-5 h-5 stroke-[3]" />
        </Link>
        <h1 className="font-black text-xl uppercase">Konfirmasi GoRide</h1>
      </div>

      <div className="flex-1 p-4 space-y-4">
        {/* Route Summary */}
        <div className="bg-white neo-border rounded-xl p-4 neo-shadow space-y-3">
          <div className="flex items-center space-x-3">
            <MapPin className="w-5 h-5 text-green-600 stroke-[2.5]" />
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase">Pickup</p>
              <p className="font-black">{pickup}</p>
            </div>
          </div>
          <div className="ml-2.5 border-l-2 border-dashed border-gray-300 h-4" />
          <div className="flex items-center space-x-3">
            <MapPin className="w-5 h-5 text-red-600 stroke-[2.5]" />
            <div>
              <p className="text-[10px] font-black text-gray-400 uppercase">Dropoff</p>
              <p className="font-black">{dropoff}</p>
            </div>
          </div>
        </div>

        {/* Price Estimate */}
        <div className="bg-[var(--color-accent)] neo-border rounded-xl p-4 neo-shadow">
          <div className="flex items-center space-x-3 mb-3">
            <Bike className="w-6 h-6 stroke-[2.5]" />
            <p className="font-black uppercase">GoRide Estimate</p>
          </div>
          {isLoading ? (
            <div className="h-8 w-32 bg-black/20 animate-pulse rounded-lg" />
          ) : (
            <div className="space-y-1">
              <p className="text-3xl font-black">{formatRupiah(pricing?.estimate_price || 15000)}</p>
              <p className="text-xs font-bold opacity-70">≈ {pricing?.distance_km?.toFixed(1) || '4.5'} km</p>
            </div>
          )}
        </div>

        {/* Payment Method */}
        <div className="space-y-2">
          <p className="text-xs font-black uppercase tracking-wider text-gray-500">Metode Pembayaran</p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { id: 'GoPay', label: 'GoPay', icon: CreditCard, color: 'bg-[var(--color-primary)]' },
              { id: 'Cash', label: 'Tunai', icon: Banknote, color: 'bg-white' },
            ].map(pm => {
              const Icon = pm.icon;
              return (
                <button
                  key={pm.id}
                  onClick={() => setPaymentMethod(pm.id as 'GoPay' | 'Cash')}
                  className={`flex items-center space-x-2 p-3 neo-border rounded-xl neo-shadow transition-all ${paymentMethod === pm.id ? `${pm.color} translate-y-[-2px] shadow-[6px_6px_0_0_rgba(0,0,0,1)]` : 'bg-white'}`}
                >
                  <Icon className="w-5 h-5 stroke-[2.5]" />
                  <span className="font-black text-sm">{pm.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Info */}
        <div className="bg-white neo-border rounded-xl p-3 text-xs font-bold text-gray-600 space-y-1">
          <p>✅ Harga sudah termasuk asuransi perjalanan</p>
          <p>⏱️ Estimasi waktu tunggu: 3-5 menit</p>
        </div>
      </div>

      <div className="p-4 bg-white border-t-4 border-black">
        <button
          onClick={handleOrder}
          disabled={isLoading || isOrdering}
          className="w-full bg-[var(--color-secondary)] hover:bg-green-300 disabled:bg-gray-200 text-black font-black text-base py-4 rounded-xl neo-border neo-shadow neo-shadow-hover uppercase tracking-wider"
        >
          {isOrdering ? 'Memesan...' : 'Pesan GoRide Sekarang'}
        </button>
      </div>
    </div>
  );
}

export default function GoRideConfirmPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-full"><p className="font-black uppercase">Loading...</p></div>}>
      <ConfirmContent />
    </Suspense>
  );
}
