'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { apiFetch, getMockDB, saveMockDB } from '@/lib/api';
import { Star, CheckCircle, Home } from 'lucide-react';

function FoodCompleteContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId') || '';
  const [order, setOrder] = useState<any>(null);
  const [merchantRating, setMerchantRating] = useState(5);
  const [driverRating, setDriverRating] = useState(5);
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const db = getMockDB();
    const o = db.foodorders.find(x => x.id === orderId);
    setOrder(o || null);
  }, [orderId]);

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      await apiFetch('/api/v1/ratings', { method: 'POST', body: JSON.stringify({ target_id: orderId, rating: merchantRating, type: 'merchant' }) });
      await apiFetch('/api/v1/ratings', { method: 'POST', body: JSON.stringify({ target_id: orderId, rating: driverRating, type: 'driver' }) });
      // Update local DB
      const db = getMockDB();
      const idx = db.foodorders.findIndex(f => f.id === orderId);
      if (idx !== -1) {
        db.foodorders[idx].status = 'COMPLETED';
        db.foodorders[idx].merchantRating = merchantRating;
        db.foodorders[idx].driverRating = driverRating;
        saveMockDB(db);
      }
      setSubmitted(true);
    } finally { setIsLoading(false); }
  };

  if (submitted) return (
    <div className="flex flex-col items-center justify-center h-full space-y-6 p-6">
      <div className="bg-[var(--color-secondary)] neo-border p-6 rounded-2xl neo-shadow text-center space-y-3 w-full">
        <CheckCircle className="w-16 h-16 mx-auto stroke-[1.5]" />
        <h2 className="text-2xl font-black uppercase">Selamat Makan!</h2>
        <p className="text-sm font-bold text-gray-600">Rating kamu telah dikirim. Terima kasih!</p>
      </div>
      <Link href="/home" className="w-full bg-[var(--color-accent)] neo-border rounded-xl py-4 text-center font-black uppercase neo-shadow flex items-center justify-center space-x-2">
        <Home className="w-5 h-5 stroke-[2.5]" /><span>Kembali ke Beranda</span>
      </Link>
    </div>
  );

  const StarRating = ({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) => (
    <div className="space-y-2">
      <p className="text-xs font-black uppercase">{label}</p>
      <div className="flex space-x-2">
        {[1,2,3,4,5].map(s => (
          <button key={s} onClick={() => onChange(s)} className="transition-transform hover:scale-125">
            <Star className={`w-8 h-8 stroke-[2] ${s <= value ? 'fill-[var(--color-accent)] text-[var(--color-accent)]' : 'text-gray-300'}`} />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      <div className="bg-[var(--color-primary)] border-b-4 border-black p-4">
        <h1 className="font-black text-xl uppercase">Pesanan Selesai! 🎉</h1>
      </div>
      <div className="flex-1 p-4 space-y-4">
        {order && (
          <div className="bg-white neo-border rounded-xl p-4 neo-shadow space-y-2">
            <p className="font-black text-base">{order.merchantName}</p>
            {order.items?.map((it: any, i: number) => (
              <div key={i} className="flex justify-between text-sm font-bold">
                <span>{it.quantity}x {it.name}</span>
                <span>{formatRupiah(it.price * it.quantity)}</span>
              </div>
            ))}
            <div className="border-t-2 border-black pt-2 flex justify-between font-black">
              <span>Total</span><span>{formatRupiah(order.total)}</span>
            </div>
          </div>
        )}
        <div className="bg-white neo-border rounded-xl p-4 neo-shadow space-y-4">
          <p className="font-black text-sm uppercase">Berikan Penilaian</p>
          <StarRating label="Rating Restoran" value={merchantRating} onChange={setMerchantRating} />
          <StarRating label="Rating Driver" value={driverRating} onChange={setDriverRating} />
        </div>
      </div>
      <div className="p-4 bg-white border-t-4 border-black">
        <button onClick={handleSubmit} disabled={isLoading}
          className="w-full bg-[var(--color-accent)] disabled:bg-gray-200 text-black font-black text-base py-4 rounded-xl neo-border neo-shadow neo-shadow-hover uppercase">
          {isLoading ? 'Mengirim...' : 'Kirim Rating & Selesai'}
        </button>
      </div>
    </div>
  );
}

export default function GoFoodCompletePage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-full"><p className="font-black uppercase">Loading...</p></div>}>
      <FoodCompleteContent />
    </Suspense>
  );
}
