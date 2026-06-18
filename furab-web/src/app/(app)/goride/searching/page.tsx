'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { Bike, X } from 'lucide-react';
import Link from 'next/link';

function SearchingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rideId = searchParams.get('rideId') || '';
  const [status, setStatus] = useState('PENDING');
  const [driver, setDriver] = useState<any>(null);
  const [dots, setDots] = useState('');

  // Animated dots
  useEffect(() => {
    const t = setInterval(() => setDots(d => d.length >= 3 ? '' : d + '.'), 500);
    return () => clearInterval(t);
  }, []);

  // Poll for driver match every 3 seconds
  useEffect(() => {
    if (!rideId) return;
    const interval = setInterval(async () => {
      try {
        const ride = await apiFetch<any>(`/api/v1/rides/${rideId}`);
        setStatus(ride.status);
        if (ride.status === 'ASSIGNED' && ride.driverName) {
          setDriver({ name: ride.driverName, vehicle: ride.driverVehicle });
          clearInterval(interval);
          // Redirect to tracking after 2 seconds
          setTimeout(() => router.push(`/goride/tracking?rideId=${rideId}`), 2500);
        }
      } catch {}
    }, 3000);
    return () => clearInterval(interval);
  }, [rideId, router]);

  return (
    <div className="flex flex-col min-h-full bg-[var(--color-background)] items-center justify-center p-6 space-y-6">
      {/* Cancel button */}
      <div className="w-full flex justify-end">
        <Link href="/home" className="bg-white neo-border p-2 rounded-xl neo-shadow">
          <X className="w-5 h-5 stroke-[3]" />
        </Link>
      </div>

      {/* Spinner */}
      <div className="relative flex items-center justify-center">
        <div className="w-32 h-32 rounded-full border-4 border-black bg-[var(--color-secondary)] animate-pulse flex items-center justify-center neo-shadow">
          <Bike className="w-14 h-14 stroke-[2]" />
        </div>
        <div className="absolute w-40 h-40 rounded-full border-4 border-dashed border-black animate-spin opacity-30" />
      </div>

      {!driver ? (
        <>
          <div className="text-center">
            <h2 className="text-2xl font-black uppercase">Mencari Driver{dots}</h2>
            <p className="text-sm font-bold text-gray-500 mt-1">Mohon tunggu, kami sedang mencarikan driver terbaik untukmu.</p>
          </div>
          <div className="bg-white neo-border rounded-xl p-4 neo-shadow w-full space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="uppercase text-gray-500">Status Order</span>
              <span className="font-black bg-[var(--color-accent)] px-2 rounded">{status}</span>
            </div>
            <div className="flex justify-between text-xs font-bold">
              <span className="uppercase text-gray-500">Estimasi Tunggu</span>
              <span className="font-black">2-5 menit</span>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="bg-[var(--color-secondary)] neo-border rounded-xl p-4 neo-shadow w-full text-center space-y-2">
            <p className="font-black text-lg uppercase">🎉 Driver Ditemukan!</p>
            <p className="font-black text-base">{driver.name}</p>
            <p className="text-sm font-bold text-gray-600">{driver.vehicle}</p>
            <p className="text-xs font-bold text-gray-500 mt-1">Mengarahkan ke halaman tracking...</p>
          </div>
        </>
      )}
    </div>
  );
}

export default function GoRideSearchingPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-full"><p className="font-black uppercase">Loading...</p></div>}>
      <SearchingContent />
    </Suspense>
  );
}
