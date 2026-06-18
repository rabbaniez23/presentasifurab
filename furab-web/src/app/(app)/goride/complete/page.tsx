'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { apiFetch, getMockDB } from '@/lib/api';
import { Star, CheckCircle, MapPin, Home } from 'lucide-react';

function CompleteContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rideId = searchParams.get('rideId') || '';
  const [ride, setRide] = useState<any>(null);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [review, setReview] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const db = getMockDB();
    const r = db.rides.find(x => x.id === rideId);
    if (r) setRide(r);
  }, [rideId]);

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      await apiFetch(`/api/v1/rides/${rideId}/ratings`, {
        method: 'POST',
        body: JSON.stringify({ rating, review, ride_id: rideId }),
      });
      await apiFetch('/api/v1/ratings', {
        method: 'POST',
        body: JSON.stringify({ target_id: rideId, rating, type: 'driver' }),
      });
      setSubmitted(true);
    } catch (e) {
      setSubmitted(true);
    } finally {
      setIsLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-6 p-6">
        <div className="bg-[var(--color-secondary)] neo-border p-6 rounded-2xl neo-shadow text-center space-y-3">
          <CheckCircle className="w-16 h-16 mx-auto stroke-[1.5]" />
          <h2 className="text-2xl font-black uppercase">Terima Kasih!</h2>
          <p className="text-sm font-bold text-gray-600">Rating kamu telah dikirim. Semoga perjalananmu menyenangkan!</p>
        </div>
        <Link href="/home" className="w-full bg-[var(--color-accent)] neo-border rounded-xl py-4 text-center font-black uppercase neo-shadow neo-shadow-hover flex items-center justify-center space-x-2">
          <Home className="w-5 h-5 stroke-[2.5]" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)]">
      <div className="bg-[var(--color-secondary)] border-b-4 border-black p-4">
        <h1 className="font-black text-xl uppercase">Perjalanan Selesai!</h1>
        <p className="text-xs font-bold opacity-70">Berikan penilaian untuk driver kamu</p>
      </div>

      <div className="flex-1 p-4 space-y-4">
        {/* Trip Summary */}
        {ride && (
          <div className="bg-white neo-border rounded-xl p-4 neo-shadow space-y-3">
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-green-600 stroke-[2.5]" />
              <p className="font-bold text-sm">{ride.pickup}</p>
            </div>
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-red-600 stroke-[2.5]" />
              <p className="font-bold text-sm">{ride.dropoff}</p>
            </div>
            <div className="border-t-2 border-black pt-3 flex justify-between items-center">
              <span className="font-black text-xs uppercase">Total Bayar</span>
              <span className="font-black text-xl">{formatRupiah(ride.price || 0)}</span>
            </div>
            <div className="flex justify-between text-xs font-bold text-gray-500">
              <span>Metode</span>
              <span>{ride.paymentMethod}</span>
            </div>
          </div>
        )}

        {/* Rating */}
        <div className="bg-white neo-border rounded-xl p-4 neo-shadow space-y-4">
          <p className="font-black text-sm uppercase">Berikan Rating untuk Driver</p>
          <div className="flex justify-center space-x-2">
            {[1,2,3,4,5].map(s => (
              <button
                key={s}
                onMouseEnter={() => setHoverRating(s)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(s)}
                className="transition-transform hover:scale-125"
              >
                <Star className={`w-9 h-9 stroke-[2] transition-colors ${s <= (hoverRating || rating) ? 'fill-[var(--color-accent)] text-[var(--color-accent)]' : 'text-gray-300'}`} />
              </button>
            ))}
          </div>
          <p className="text-center text-sm font-black uppercase">
            {['', 'Sangat Buruk', 'Buruk', 'Cukup', 'Bagus', 'Luar Biasa!'][rating]}
          </p>

          <textarea
            value={review}
            onChange={e => setReview(e.target.value)}
            placeholder="Ceritakan pengalaman perjalananmu... (opsional)"
            rows={3}
            className="w-full bg-[var(--color-background)] neo-border rounded-xl p-3 text-sm font-semibold resize-none focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>
      </div>

      <div className="p-4 bg-white border-t-4 border-black">
        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="w-full bg-[var(--color-accent)] hover:bg-yellow-300 disabled:bg-gray-200 text-black font-black text-base py-4 rounded-xl neo-border neo-shadow neo-shadow-hover uppercase tracking-wider"
        >
          {isLoading ? 'Mengirim...' : 'Kirim Rating & Selesai'}
        </button>
      </div>
    </div>
  );
}

export default function GoRideCompletePage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-full"><p className="font-black uppercase">Loading...</p></div>}>
      <CompleteContent />
    </Suspense>
  );
}
